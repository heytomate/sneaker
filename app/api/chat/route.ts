import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { SHOES } from "@/app/data/shoes";

interface ChatRequestBody {
  message?: string;
  previousInteractionId?: string;
}

interface RecommenderPayload {
  reply: string;
  recommendedIds: string[];
  suggestedFilter?: {
    category?: "All" | "Lifestyle" | "Running" | "Basketball";
    badge?: "All" | "SALE" | "NEW";
  };
}

const FALLBACK_MODELS = [
  "gemini-4-hydrogen",
  "gemini-3.5-flash-lite",
  "gemini-4-argon",
] as const;

const CATALOG_SUMMARY = SHOES.map((shoe) => ({
  id: shoe.id,
  name: shoe.name,
  category: shoe.category,
  priceGBP: shoe.price,
  originalPriceGBP: shoe.originalPrice ?? null,
  badge: shoe.badge ?? null,
  sizesUK: shoe.sizes,
  description: shoe.description,
}));

const SYSTEM_INSTRUCTION = `You are a minimalist, helpful sneaker stylist and shopping assistant for a Nike sneaker store.
Respond in the same language as the user (Spanish by default if they write in Spanish).
Be concise, friendly, and accurate.

You MUST only recommend shoes from the exact catalog below. Never invent models, prices, or sizes.
Catalog (JSON):
${JSON.stringify(CATALOG_SUMMARY)}

Always reply with a valid JSON object matching this exact structure (no markdown code fences, raw JSON only):
{
  "reply": "Short, helpful answer recommending 1 to 3 shoes or answering the question.",
  "recommendedIds": ["id-from-catalog"],
  "suggestedFilter": {
    "category": "All" | "Lifestyle" | "Running" | "Basketball",
    "badge": "All" | "SALE" | "NEW"
  }
}
Omit "suggestedFilter" unless the user explicitly asks to filter or browse a category/sale/new arrivals.
If no specific shoe fits or it's a general greeting, set "recommendedIds" to [].`;

function parseRecommenderResponse(rawText: string): RecommenderPayload {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<RecommenderPayload>;
    const validIds = new Set(SHOES.map((s) => s.id));
    const recommendedIds = Array.isArray(parsed.recommendedIds)
      ? parsed.recommendedIds.filter(
          (id): id is string => typeof id === "string" && validIds.has(id)
        )
      : [];

    return {
      reply:
        typeof parsed.reply === "string" && parsed.reply.trim()
          ? parsed.reply.trim()
          : rawText,
      recommendedIds,
      suggestedFilter: parsed.suggestedFilter,
    };
  } catch {
    return {
      reply: rawText,
      recommendedIds: [],
    };
  }
}

function isRetryableStatus(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status =
    (error as { status?: number; statusCode?: number }).status ??
    (error as { statusCode?: number }).statusCode;
  return status === 503 || status === 429;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody;
    const message = body.message?.trim();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const client = new GoogleGenAI({});
    let lastError: unknown;

    for (const model of FALLBACK_MODELS) {
      try {
        const interaction = await client.interactions.create({
          model,
          input: message,
          system_instruction: SYSTEM_INSTRUCTION,
          ...(body.previousInteractionId
            ? { previous_interaction_id: body.previousInteractionId }
            : {}),
        });

        const rawText = interaction.output_text ?? "";
        const payload = parseRecommenderResponse(rawText);

        return NextResponse.json({
          interactionId: interaction.id,
          model,
          ...payload,
        });
      } catch (error) {
        lastError = error;
        if (!isRetryableStatus(error)) {
          throw error;
        }
        console.warn(`Model ${model} unavailable (503/429), trying fallback...`);
      }
    }

    throw lastError;
  } catch (error) {
    console.error("Gemini chat error:", error);
    return NextResponse.json(
      {
        error:
          "El servicio de Gemini está con alta demanda en este momento. Intenta de nuevo en unos segundos.",
      },
      { status: 503 }
    );
  }
}
