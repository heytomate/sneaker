"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Shoe } from "../data/shoes";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendedShoes?: Shoe[];
  suggestedFilter?: {
    category?: "All" | "Lifestyle" | "Running" | "Basketball";
    badge?: "All" | "SALE" | "NEW";
  };
}

interface ShoeRecommenderChatProps {
  shoes: Shoe[];
  onSelectShoe: (shoe: Shoe) => void;
  onQuickAdd: (shoe: Shoe, size: number) => void;
  onApplyFilter: (filter: {
    category?: "All" | "Lifestyle" | "Running" | "Basketball";
    badge?: "All" | "SALE" | "NEW";
  }) => void;
}

const QUICK_PROMPTS = [
  "Quiero zapatillas para correr",
  "¿Qué modelos están en oferta?",
  "Busco algo por menos de £100",
  "Recomiéndame unas de baloncesto",
];

export default function ShoeRecommenderChat({
  shoes,
  onSelectShoe,
  onQuickAdd,
  onApplyFilter,
}: ShoeRecommenderChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);

  const createMessageId = (prefix: string) => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return `${prefix}-${id}`;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isOpen]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: createMessageId("user"),
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          previousInteractionId: interactionId,
        }),
      });

      const data = (await response.json()) as {
        interactionId?: string;
        reply?: string;
        recommendedIds?: string[];
        suggestedFilter?: {
          category?: "All" | "Lifestyle" | "Running" | "Basketball";
          badge?: "All" | "SALE" | "NEW";
        };
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "Error al conectar con Gemini.");
      }

      if (data.interactionId) {
        setInteractionId(data.interactionId);
      }

      const recommendedShoes = (data.recommendedIds ?? [])
        .map((id) => shoes.find((s) => s.id === id))
        .filter((s): s is Shoe => Boolean(s));

      const assistantMessage: ChatMessage = {
        id: createMessageId("assistant"),
        role: "assistant",
        text: data.reply ?? "Aquí tienes algunas opciones recomendadas.",
        recommendedShoes,
        suggestedFilter: data.suggestedFilter,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (data.suggestedFilter) {
        onApplyFilter(data.suggestedFilter);
      }
    } catch (error) {
      const errorText =
        error instanceof Error
          ? error.message
          : "Ocurrió un error al consultar el asistente.";
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("error"),
          role: "assistant",
          text: errorText,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setMessages([]);
    setInteractionId(undefined);
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end sm:right-7 sm:bottom-7">
      {/* Chat Panel */}
      {isOpen && (
        <div className="mb-3 flex h-[480px] max-h-[calc(100vh-6rem)] w-[360px] max-w-[calc(100vw-2.5rem)] flex-col border border-[#e5e5e5] bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#eeeeee] px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#111111] uppercase">
                Sneaker Advisor
              </p>
              <p className="text-[10px] text-[#8c8c8c]">
                Recomendador con Gemini AI
              </p>
            </div>
            <div className="flex items-center gap-3">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="cursor-pointer text-[10px] text-[#8c8c8c] underline hover:text-[#111111]"
                >
                  Reiniciar
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar chat"
                className="cursor-pointer text-[18px] leading-none text-[#8c8c8c] hover:text-[#111111]"
              >
                ×
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="space-y-4 py-2">
                <div className="bg-[#f4f4f4] p-3 text-[12px] leading-relaxed text-[#222222]">
                  Hola. Dime qué estilo buscas, tu presupuesto o para qué vas a
                  usar tus zapatillas y te recomiendo los mejores pares de la
                  tienda.
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10px] font-medium tracking-[0.06em] text-[#8c8c8c] uppercase">
                    Sugerencias rápidas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="cursor-pointer rounded-[2px] border border-[#e2e2e2] bg-white px-2.5 py-1.5 text-left text-[11px] text-[#333333] transition-colors hover:border-[#111111] hover:text-[#111111]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-3 py-2 text-[12px] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#111111] text-white"
                        : "bg-[#f4f4f4] text-[#111111]"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Recommended Product Cards */}
                  {msg.recommendedShoes && msg.recommendedShoes.length > 0 && (
                    <div className="mt-2 w-full space-y-2">
                      {msg.recommendedShoes.map((shoe) => (
                        <div
                          key={shoe.id}
                          className="flex items-center gap-3 border border-[#eeeeee] bg-white p-2"
                        >
                          <div className="relative h-14 w-16 shrink-0 bg-[#f4f4f4]">
                            <Image
                              src={shoe.image}
                              alt={shoe.name}
                              fill
                              sizes="64px"
                              className="object-cover mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11.5px] font-medium text-[#111111]">
                              {shoe.name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px]">
                              {shoe.originalPrice && (
                                <span className="text-[#c7c7c7] line-through">
                                  £{shoe.originalPrice.toFixed(2)}
                                </span>
                              )}
                              <span className="text-[#777777]">
                                £{shoe.price.toFixed(2)}
                              </span>
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => onSelectShoe(shoe)}
                              className="cursor-pointer border border-[#dcdcdc] px-2 py-1 text-[10px] font-medium text-[#111111] hover:border-[#111111]"
                            >
                              Ver
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onQuickAdd(shoe, shoe.sizes[0] ?? 9)
                              }
                              className="cursor-pointer bg-[#111111] px-2 py-1 text-[10px] font-medium text-white hover:bg-[#2c2c2c]"
                            >
                              + Cart
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex items-start">
                <div className="bg-[#f4f4f4] px-3 py-2 text-[11px] text-[#757575]">
                  Buscando recomendaciones...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#eeeeee] px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta por un modelo, talla o uso..."
              disabled={isLoading}
              className="flex-1 bg-transparent text-[12px] text-[#111111] placeholder-[#a3a3a3] outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="cursor-pointer rounded-[2px] bg-[#111111] px-3 py-1.5 text-[10.5px] font-medium tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#2c2c2c] disabled:cursor-not-allowed disabled:bg-[#cccccc]"
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      {/* Minimalist Floating Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Abrir asistente recomendador"
        className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] bg-[#111111] px-4 py-2.5 text-[11px] font-medium tracking-[0.06em] text-white uppercase shadow-lg transition-colors hover:bg-[#2c2c2c]"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6A1.5 1.5 0 0 1 14.5 13H8l-3.5 3v-3H5.5A1.5 1.5 0 0 1 4 11.5v-6Z" />
        </svg>
        <span>{isOpen ? "Cerrar" : "AI Stylist"}</span>
      </button>
    </div>
  );
}
