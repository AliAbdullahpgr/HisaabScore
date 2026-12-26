import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";
import {
  enforceUidAndIpRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_HISTORY_CONTENT = 2000;

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireFirebaseUser(request);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    if (
      !enforceUidAndIpRateLimit(authResult.uid, getClientIp(request), 20, 40)
    ) {
      return NextResponse.json(
        { message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const message =
      typeof body?.message === "string" ? body.message.slice(0, MAX_MESSAGE_LENGTH) : "";

    if (!message.trim()) {
      return NextResponse.json(
        { message: "A message is required" },
        { status: 400 }
      );
    }

    const conversationHistory = Array.isArray(body?.conversationHistory)
      ? body.conversationHistory
          .slice(-MAX_HISTORY_MESSAGES)
          .map((entry: { role?: unknown; content?: unknown }) => ({
            role: entry?.role === "assistant" ? "assistant" : "user",
            content:
              typeof entry?.content === "string"
                ? entry.content.slice(0, MAX_HISTORY_CONTENT)
                : "",
          }))
      : [];

    const { getUserTransactions } = await import(
      "@/lib/firebase/admin-firestore"
    );
    const transactions = await getUserTransactions(authResult.uid);

    const { chatWithFinanceAdvisor } = await import("@/ai/flows/finance-chat");
    const result = await chatWithFinanceAdvisor({
      message,
      transactions: transactions.slice(0, 120).map((transaction) => ({
        date: transaction.date,
        merchant: transaction.merchant,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        status: transaction.status || "cleared",
      })),
      conversationHistory,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { message: "Failed to process chat request" },
      { status: 500 }
    );
  }
}
