export interface Shoe {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  badge?: "SALE" | "NEW";
  category: "Lifestyle" | "Running" | "Basketball";
  image: string;
  popularity: number;
  description: string;
  sizes: number[];
}

export const SHOES: Shoe[] = [
  {
    id: "nike-m2k-tekno",
    name: "Nike M2K Tekno",
    price: 89.95,
    category: "Lifestyle",
    image: "/shoes/m2k-tekno.jpg",
    popularity: 95,
    description:
      "Inspired by the Monarch franchise, the Nike M2K Tekno pushes the silhouette into the future with layered uppers and a sculpted foam midsole.",
    sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 11],
  },
  {
    id: "nike-air-max-270",
    name: "Nike Air Max 270",
    price: 101.95,
    originalPrice: 114.95,
    badge: "SALE",
    category: "Lifestyle",
    image: "/shoes/air-max-270.jpg",
    popularity: 99,
    description:
      "Featuring Nike's first lifestyle Air unit, the Air Max 270 delivers visible cushioning under every step with a breathable engineered mesh upper.",
    sizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11],
  },
  {
    id: "nike-react-element-55",
    name: "Nike React Element 55",
    price: 114.95,
    badge: "NEW",
    category: "Running",
    image: "/shoes/react-element-55.jpg",
    popularity: 92,
    description:
      "Lightweight Nike React foam delivers a smooth, responsive ride paired with a sleek textile upper and geometric rubber outsole pods.",
    sizes: [7, 7.5, 8, 9, 9.5, 10, 11],
  },
  {
    id: "air-jordan-1-mid",
    name: "Air Jordan 1 Mid",
    price: 79.95,
    category: "Basketball",
    image: "/shoes/air-jordan-1-mid.jpg",
    popularity: 98,
    description:
      "Inspired by the original AJ1, the Air Jordan 1 Mid pairs full-grain leather with encapsulated Air-Sole cushioning and iconic court heritage.",
    sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
  },
  {
    id: "nike-zoom-pegasus-turbo",
    name: "Nike Zoom Pegasus Turbo",
    price: 159.95,
    category: "Running",
    image: "/shoes/zoom-pegasus-turbo.jpg",
    popularity: 90,
    description:
      "Engineered with ZoomX foam for high energy return, the Zoom Pegasus Turbo brings marathon-ready speed to daily training.",
    sizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5],
  },
  {
    id: "nike-free-rn-5",
    name: "Nike Free RN 5.0",
    price: 94.95,
    category: "Running",
    image: "/shoes/free-rn-5.jpg",
    popularity: 86,
    description:
      "Built for natural motion on short runs, the Nike Free RN 5.0 features a low-profile foam midsole with deep flex grooves.",
    sizes: [7, 8, 8.5, 9, 9.5, 10, 11],
  },
  {
    id: "lebron-16",
    name: "LeBron 16",
    price: 164.95,
    category: "Basketball",
    image: "/shoes/lebron-16.jpg",
    popularity: 88,
    description:
      "Crafted with Battleknit 2.0 and articulated Max Air + Zoom Air cushioning for explosive court power and lockdown support.",
    sizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
  },
  {
    id: "nike-air-vapormax-plus",
    name: "Nike Air VaporMax Plus",
    price: 169.95,
    category: "Lifestyle",
    image: "/shoes/air-vapormax-plus.jpg",
    popularity: 94,
    description:
      "Fusing the 1998 Air Max Plus floating cage with revolutionary VaporMax Air pods for lightweight, bouncy street comfort.",
    sizes: [7, 7.5, 8, 8.5, 9, 10, 11],
  },
  {
    id: "jordan-proto-max-720",
    name: "Jordan Proto-Max 720",
    price: 169.95,
    category: "Basketball",
    image: "/shoes/jordan-proto-max-720.jpg",
    popularity: 84,
    description:
      "Space-age utility meets full-length 720 Air cushioning in a lightweight ripstop shroud with adjustable heel strap.",
    sizes: [8, 8.5, 9, 9.5, 10, 11],
  },
  {
    id: "nike-air-max-97-essential",
    name: "Nike Air Max 97 Essential",
    price: 144.95,
    badge: "NEW",
    category: "Lifestyle",
    image: "/shoes/air-vapormax-plus.jpg",
    popularity: 82,
    description:
      "Ripple lines inspired by Japanese bullet trains meet full-length Max Air cushioning for timeless street presence.",
    sizes: [7, 8, 9, 10, 11],
  },
  {
    id: "nike-pegasus-trail",
    name: "Nike Air Zoom Pegasus 36",
    price: 109.95,
    originalPrice: 129.95,
    badge: "SALE",
    category: "Running",
    image: "/shoes/zoom-pegasus-turbo.jpg",
    popularity: 80,
    description:
      "Perforated engineered mesh and full-length Zoom Air keep your stride cool and responsive mile after mile.",
    sizes: [7.5, 8, 8.5, 9, 9.5, 10],
  },
  {
    id: "air-jordan-1-low",
    name: "Air Jordan 1 Low SE",
    price: 89.95,
    category: "Basketball",
    image: "/shoes/air-jordan-1-mid.jpg",
    popularity: 85,
    description:
      "Clean low-top court silhouette with crisp leather overlays and everyday Air cushioning.",
    sizes: [7, 8, 8.5, 9, 9.5, 10, 11],
  },
];
