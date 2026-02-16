"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-2.0-flash",
  "gemini-2.0-flash-exp",
] as const;

const MAX_TRANSACTIONS_IN_PROMPT = 120;
const MAX_HISTORY_MESSAGES = 10;

const FinanceChatInputSchema = z.object({
  message: z.string().describe("User message to the finance advisor"),
  transactions: z
    .array(
      z.object({
        date: z.string(),
        merchant: z.string(),
        amount: z.number(),
        type: z.string(),
        category: z.string(),
        status: z.string(),
      })
    )
    .describe("User transaction history"),
  conversationHistory: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .optional()
    .describe("Previous conversation messages"),
});

const FinanceChatOutputSchema = z.object({
  response: z.string().describe("AI assistant response"),
});

export type FinanceChatInput = z.infer<typeof FinanceChatInputSchema>;
export type FinanceChatOutput = z.infer<typeof FinanceChatOutputSchema>;

function sanitizeText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function buildTransactionSummary(transactions: FinanceChatInput["transactions"]): {
  summary: string;
  shownCount: number;
} {
  if (transactions.length === 0) {
    return { summary: "No transactions available yet.", shownCount: 0 };
  }

  const recentTransactions = transactions.slice(0, MAX_TRANSACTIONS_IN_PROMPT);
  const summary = recentTransactions
    .map(
      (t) =>
        `- Date: ${t.date}, Merchant: ${t.merchant}, Amount: ${t.amount}, Type: ${t.type}, Category: ${t.category}, Status: ${t.status}`
    )
    .join("\n");

  return {
    summary,
    shownCount: recentTransactions.length,
  };
}

function buildConversationHistory(
  history: FinanceChatInput["conversationHistory"]
): string {
  if (!history || history.length === 0) return "";

  return history
    .slice(-MAX_HISTORY_MESSAGES)
    .map((msg) => `${msg.role}: ${sanitizeText(msg.content)}`)
    .join("\n");
}

async function generateWithFallback(
  genAI: GoogleGenerativeAI,
  prompt: string
): Promise<string> {
  let lastError: unknown = null;

  for (const modelName of GEMINI_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.7,
          topP: 0.9,
          topK: 32,
          maxOutputTokens: 1024,
        },
      });

      const result = await model.generateContent(prompt);
      const text = result.response.text()?.trim();

      if (!text) {
        throw new Error(`Model ${modelName} returned an empty response`);
      }

      return text;
    } catch (error) {
      lastError = error;
      console.warn(`[Finance Chat] Model ${modelName} failed`, error);
    }
  }

  const lastErrorMessage =
    lastError instanceof Error ? lastError.message : "Unknown error";
  throw new Error(`All Gemini models failed. Last error: ${lastErrorMessage}`);
}

export async function chatWithFinanceAdvisor(
  input: FinanceChatInput
): Promise<FinanceChatOutput> {
  try {
    const validatedInput = FinanceChatInputSchema.parse(input);
    const apiKey = process.env.GOOGLE_GENAI_API_KEY;

    if (!apiKey) {
      console.error("GOOGLE_GENAI_API_KEY is not set");
      return { response: "Configuration error. Please contact support." };
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const safeMessage = sanitizeText(validatedInput.message);
    if (!safeMessage) {
      return { response: "Please enter a message so I can help you." };
    }

    // Build transaction summary
    const { summary: transactionSummary, shownCount } = buildTransactionSummary(
      validatedInput.transactions
    );

    // Build conversation history
    const conversationHistory = buildConversationHistory(
      validatedInput.conversationHistory
    );

    const prompt = `You are a friendly and knowledgeable personal finance advisor. Your role is to help users understand their spending habits, provide budgeting advice, and offer financial tips based on their transaction history.

USER'S TRANSACTION DATA:
Showing ${shownCount} of ${validatedInput.transactions.length} transactions for context.
${transactionSummary}

${conversationHistory ? `CONVERSATION HISTORY:\n${conversationHistory}\n` : ""}

USER MESSAGE: ${safeMessage}

Guidelines:
- Be conversational, friendly, and supportive
- Provide specific insights based on their actual transaction data
- Offer actionable advice and tips
- If they ask about spending patterns, analyze their transactions
- Suggest budgeting strategies when relevant
- Be encouraging about good financial habits
- Keep responses concise but helpful (2-4 sentences usually)
- Use emojis occasionally to be friendly 😊
- If no transactions exist, encourage them to upload documents to get started

Respond to the user's message:`;

    const response = await generateWithFallback(genAI, prompt);

    return { response };
  } catch (error) {
    console.error("chatWithFinanceAdvisor error:", error);
    return {
      response:
        "I apologize, but I encountered an error. Please try again later.",
    };
  }
}
