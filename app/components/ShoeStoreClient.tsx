"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Shoe } from "../data/shoes";
import ShoeRecommenderChat from "./ShoeRecommenderChat";

interface CartItem {
  shoe: Shoe;
  size: number;
  quantity: number;
}

type SortOption = "popular" | "price-asc" | "price-desc" | "newest";
type NavSection = "MAN" | "WOMAN" | "KIDS" | "COLLECTIONS" | "CONTACT";

const NAV_ITEMS: NavSection[] = [
  "MAN",
  "WOMAN",
  "KIDS",
  "COLLECTIONS",
  "CONTACT",
];

const CATEGORIES = ["All", "Lifestyle", "Running", "Basketball"] as const;
const BADGES = ["All", "SALE", "NEW"] as const;

export default function ShoeStoreClient({ shoes }: { shoes: Shoe[] }) {
  const [activeNav, setActiveNav] = useState<NavSection>("MAN");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [selectedBadge, setSelectedBadge] =
    useState<(typeof BADGES)[number]>("All");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [showAll, setShowAll] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedShoe, setSelectedShoe] = useState<Shoe | null>(null);
  const [selectedSize, setSelectedSize] = useState<number>(9);

  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => [
    {
      shoe: shoes[1] ?? shoes[0],
      size: 9,
      quantity: 1,
    },
  ]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => sum + item.shoe.price * item.quantity, 0),
    [cart]
  );

  const filteredShoes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = shoes.filter((shoe) => {
      if (selectedCategory !== "All" && shoe.category !== selectedCategory) {
        return false;
      }
      if (selectedBadge !== "All" && shoe.badge !== selectedBadge) {
        return false;
      }
      if (query && !shoe.name.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    const sorted = [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "newest") {
        const aNew = a.badge === "NEW" ? 1 : 0;
        const bNew = b.badge === "NEW" ? 1 : 0;
        return bNew - aNew || b.popularity - a.popularity;
      }
      return b.popularity - a.popularity;
    });

    return sorted;
  }, [shoes, selectedCategory, selectedBadge, searchQuery, sortBy]);

  const visibleShoes = showAll ? filteredShoes : filteredShoes.slice(0, 9);

  const sectionTitle =
    activeNav === "MAN"
      ? "Man Shoes"
      : activeNav === "WOMAN"
        ? "Woman Shoes"
        : activeNav === "KIDS"
          ? "Kids Shoes"
          : activeNav === "COLLECTIONS"
            ? "Collections"
            : "Man Shoes";

  const breadcrumbSegment =
    activeNav === "WOMAN"
      ? "Women"
      : activeNav === "KIDS"
        ? "Kids"
        : activeNav === "COLLECTIONS"
          ? "Collections"
          : "Men";

  function handleOpenProduct(shoe: Shoe) {
    setSelectedShoe(shoe);
    setSelectedSize(shoe.sizes[Math.floor(shoe.sizes.length / 2)] ?? 9);
  }

  function handleAddToCart(shoe: Shoe, size: number) {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.shoe.id === shoe.id && item.size === size
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + 1,
        };
        return next;
      }
      return [...prev, { shoe, size, quantity: 1 }];
    });
    setSelectedShoe(null);
    setCartOpen(true);
  }

  function handleUpdateQuantity(shoeId: string, size: number, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.shoe.id === shoeId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) + (selectedBadge !== "All" ? 1 : 0);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Top Navigation */}
      <header className="w-full bg-white">
        <div className="mx-auto flex h-[80px] max-w-[1120px] items-center justify-between px-6 sm:px-10">
          {/* Brand Swoosh */}
          <button
            type="button"
            onClick={() => {
              setActiveNav("MAN");
              setSelectedCategory("All");
              setSelectedBadge("All");
              setSearchQuery("");
            }}
            aria-label="Nike Home"
            className="cursor-pointer py-2 pr-2 text-[#111111] transition-opacity hover:opacity-75"
          >
            <svg
              viewBox="0 0 69 24"
              fill="currentColor"
              className="h-[18px] w-[48px]"
              aria-hidden="true"
            >
              <path d="M68.6 0.4L18.8 21.8C13.7 24 9.5 24.4 6.2 22.8C2.2 20.9 0.5 16.4 2.1 10.6C3.1 7 5.7 3.3 8.8 0C7.8 2.4 7.3 4.8 7.5 7C7.9 11.4 11.1 13.7 16.3 12.9C18.3 12.6 20.8 11.9 23.6 11L68.6 0.4Z" />
            </svg>
          </button>

          {/* Center Links */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 md:flex lg:gap-9"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveNav(item)}
                  className={`cursor-pointer text-[10.5px] font-medium tracking-[0.07em] uppercase transition-colors ${
                    isActive
                      ? "text-[#111111]"
                      : "text-[#555555] hover:text-[#111111]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-6 sm:gap-7">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="cursor-pointer text-[10.5px] font-medium tracking-[0.07em] text-[#222222] uppercase transition-colors hover:text-[#111111]"
            >
              SEARCH
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="cursor-pointer text-[10.5px] font-medium tracking-[0.07em] text-[#222222] uppercase transition-colors hover:text-[#111111]"
            >
              MY CART ({totalCartItems})
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <nav
          aria-label="Mobile navigation"
          className="flex items-center justify-center gap-5 border-t border-[#f2f2f2] px-6 py-2.5 md:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setActiveNav(item)}
              className={`cursor-pointer text-[10px] font-medium tracking-[0.07em] uppercase ${
                activeNav === item ? "text-[#111111]" : "text-[#757575]"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="mx-auto max-w-[1120px] px-6 pb-4 sm:px-10">
            <div className="flex items-center border-b border-[#e5e5e5] pb-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sneakers (e.g. Air Max, Jordan, Pegasus)..."
                autoFocus
                className="w-full bg-transparent text-[13px] text-[#111111] placeholder-[#a3a3a3] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer text-[11px] text-[#757575] hover:text-[#111111]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Catalog Container */}
      <main className="mx-auto max-w-[1120px] px-6 pt-6 pb-20 sm:px-10">
        {/* Title & Breadcrumb Row */}
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111111]">
            {sectionTitle}
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] text-[#8c8c8c]"
          >
            <button
              type="button"
              onClick={() => setActiveNav("MAN")}
              className="cursor-pointer transition-colors hover:text-[#111111]"
            >
              Home
            </button>
            <span className="text-[#c7c7c7]">›</span>
            <button
              type="button"
              onClick={() => setActiveNav("MAN")}
              className="cursor-pointer transition-colors hover:text-[#111111]"
            >
              {breadcrumbSegment}
            </button>
            <span className="text-[#c7c7c7]">›</span>
            <span className="text-[#c4c4c4]">Shoes</span>
          </nav>
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="mt-5 mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#111111] px-4 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#2c2c2c]"
          >
            <span>{showFilters ? "−" : "+"} Filter</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 text-[10px] text-[#cccccc]">
                ({activeFilterCount})
              </span>
            )}
          </button>

          <div className="flex items-center gap-1.5 text-[11px]">
            <label htmlFor="sort-select" className="text-[#a3a3a3]">
              Sort by:
            </label>
            <div className="relative flex items-center">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="cursor-pointer appearance-none bg-transparent pr-4 font-medium text-[#111111] outline-none"
              >
                <option value="popular">Popular</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="pointer-events-none absolute right-0 h-3 w-3 text-[#555555]"
                aria-hidden="true"
              >
                <path d="M3 4.5L6 7.5L9 4.5" />
              </svg>
            </div>
          </div>
        </div>

        {/* Collapsible Filter Panel */}
        {showFilters && (
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#eeeeee] py-3.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[#8c8c8c]">Category:</span>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-[2px] px-3 py-1 transition-colors ${
                    selectedCategory === category
                      ? "bg-[#111111] text-white"
                      : "bg-[#f4f4f4] text-[#444444] hover:bg-[#e8e8e8]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[#8c8c8c]">Tag:</span>
              {BADGES.map((badge) => (
                <button
                  key={badge}
                  type="button"
                  onClick={() => setSelectedBadge(badge)}
                  className={`cursor-pointer rounded-[2px] px-3 py-1 transition-colors ${
                    selectedBadge === badge
                      ? "bg-[#111111] text-white"
                      : "bg-[#f4f4f4] text-[#444444] hover:bg-[#e8e8e8]"
                  }`}
                >
                  {badge === "All" ? "All" : badge}
                </button>
              ))}
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSelectedBadge("All");
                  }}
                  className="ml-2 cursor-pointer text-[#757575] underline hover:text-[#111111]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        )}

        {/* Product Grid */}
        {visibleShoes.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-[#f9f9f9] py-20 text-center">
            <p className="text-[14px] font-medium text-[#111111]">
              No shoes match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedBadge("All");
                setSearchQuery("");
              }}
              className="mt-4 cursor-pointer rounded-[2px] border border-[#d9d9d9] bg-white px-4 py-1.5 text-[11px] font-medium text-[#111111] hover:border-[#111111]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {visibleShoes.map((shoe, index) => (
              <article
                key={shoe.id}
                onClick={() => handleOpenProduct(shoe)}
                className="group cursor-pointer"
              >
                {/* Image Card */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4f4f4]">
                  {shoe.badge && (
                    <span className="absolute top-3 right-3 z-10 bg-[#111111] px-2.5 py-1 text-[9px] leading-none font-semibold tracking-[0.08em] text-white uppercase">
                      {shoe.badge}
                    </span>
                  )}
                  <Image
                    src={shoe.image}
                    alt={shoe.name}
                    fill
                    loading={index < 3 ? "eager" : "lazy"}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Product Metadata */}
                <div className="mt-3">
                  <h2 className="text-[13px] leading-snug font-medium tracking-[-0.01em] text-[#111111]">
                    {shoe.name}
                  </h2>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                    {shoe.originalPrice ? (
                      <>
                        <span className="text-[#c7c7c7] line-through">
                          £{shoe.originalPrice.toFixed(2)}
                        </span>
                        <span className="text-[#999999]">
                          £{shoe.price.toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="text-[#999999]">
                        £{shoe.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Show More Button */}
        {filteredShoes.length > 9 && (
          <div className="mt-14 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#dcdcdc] bg-white px-5 py-2 text-[11px] font-medium text-[#333333] transition-colors hover:border-[#111111] hover:text-[#111111]"
            >
              <span>{showAll ? "Show less" : "Show more"}</span>
              <span className="text-[12px] leading-none text-[#777777]">
                ›
              </span>
            </button>
          </div>
        )}
      </main>

      {/* Quick View Modal */}
      {selectedShoe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedShoe(null)}
        >
          <div
            className="grid w-full max-w-[720px] grid-cols-1 overflow-hidden bg-white shadow-xl sm:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-square bg-[#f4f4f4]">
              {selectedShoe.badge && (
                <span className="absolute top-3 right-3 z-10 bg-[#111111] px-2.5 py-1 text-[9px] font-semibold tracking-[0.08em] text-white uppercase">
                  {selectedShoe.badge}
                </span>
              )}
              <Image
                src={selectedShoe.image}
                alt={selectedShoe.name}
                fill
                sizes="360px"
                className="object-cover mix-blend-multiply"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.08em] text-[#8c8c8c] uppercase">
                      {selectedShoe.category}
                    </p>
                    <h3 className="mt-1 text-[18px] font-semibold text-[#111111]">
                      {selectedShoe.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedShoe(null)}
                    aria-label="Close"
                    className="cursor-pointer text-[18px] leading-none text-[#8c8c8c] hover:text-[#111111]"
                  >
                    ×
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-2 text-[14px]">
                  {selectedShoe.originalPrice ? (
                    <>
                      <span className="text-[#c7c7c7] line-through">
                        £{selectedShoe.originalPrice.toFixed(2)}
                      </span>
                      <span className="font-medium text-[#111111]">
                        £{selectedShoe.price.toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="font-medium text-[#111111]">
                      £{selectedShoe.price.toFixed(2)}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-[12px] leading-relaxed text-[#666666]">
                  {selectedShoe.description}
                </p>

                <div className="mt-5">
                  <p className="text-[11px] font-medium text-[#111111]">
                    Select Size (UK)
                  </p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {selectedShoe.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`cursor-pointer rounded-[2px] border py-1.5 text-[11px] transition-colors ${
                          selectedSize === size
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#e2e2e2] text-[#333333] hover:border-[#111111]"
                        }`}
                      >
                        UK {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAddToCart(selectedShoe, selectedSize)}
                className="mt-6 w-full cursor-pointer rounded-[2px] bg-[#111111] py-3 text-[11px] font-medium tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#2c2c2c]"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/35"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-[380px] flex-col bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#eeeeee] pb-4">
              <h2 className="text-[13px] font-semibold tracking-[0.06em] uppercase">
                My Cart ({totalCartItems})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="cursor-pointer text-[18px] leading-none text-[#8c8c8c] hover:text-[#111111]"
              >
                ×
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-5">
              {cart.length === 0 ? (
                <p className="py-12 text-center text-[12px] text-[#8c8c8c]">
                  Your cart is empty.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.shoe.id}-${item.size}`}
                    className="flex gap-3.5 border-b border-[#f4f4f4] pb-4"
                  >
                    <div className="relative h-20 w-24 shrink-0 bg-[#f4f4f4]">
                      <Image
                        src={item.shoe.image}
                        alt={item.shoe.name}
                        fill
                        sizes="96px"
                        className="object-cover mix-blend-multiply"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[12px] font-medium text-[#111111]">
                          {item.shoe.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8c8c8c]">
                          Size UK {item.size}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 border border-[#e5e5e5] px-2 py-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateQuantity(item.shoe.id, item.size, -1)
                            }
                            className="cursor-pointer text-[#666666] hover:text-[#111111]"
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateQuantity(item.shoe.id, item.size, 1)
                            }
                            className="cursor-pointer text-[#666666] hover:text-[#111111]"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-[12px] font-medium text-[#111111]">
                          £{(item.shoe.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#eeeeee] pt-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#666666]">Subtotal</span>
                  <span className="font-semibold text-[#111111]">
                    £{cartSubtotal.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-4 w-full cursor-pointer rounded-[2px] bg-[#111111] py-3 text-[11px] font-medium tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#2c2c2c]"
                >
                  Checkout
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Minimalist AI Recommender Widget */}
      <ShoeRecommenderChat
        shoes={shoes}
        onSelectShoe={handleOpenProduct}
        onQuickAdd={handleAddToCart}
        onApplyFilter={(filter) => {
          if (filter.category) setSelectedCategory(filter.category);
          if (filter.badge) setSelectedBadge(filter.badge);
        }}
      />
    </div>
  );
}
