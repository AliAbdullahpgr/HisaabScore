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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { userId } = body ?? {};

    const authResult = await requireFirebaseUser(request, userId);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    if (
      !enforceUidAndIpRateLimit(authResult.uid, getClientIp(request), 10, 20)
    ) {
      return NextResponse.json(
        { message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const { getUserTransactions } = await import(
      "@/lib/firebase/admin-firestore"
    );
    const transactions = await getUserTransactions(authResult.uid);

    if (transactions.length === 0) {
      return NextResponse.json(
        {
          message:
            "No transactions found. Please upload and process documents first.",
          transactionCount: 0,
        },
        { status: 400 }
      );
    }

    const { analyzeTransactionsForCreditScore } = await import(
      "@/lib/credit-analysis"
    );
    const factors = analyzeTransactionsForCreditScore(transactions);

    const { calculateCreditScore } = await import(
      "@/ai/flows/calculate-credit-score"
    );
    const scoringTransactions = transactions.slice(0, 2000).map((transaction) => ({
      date: typeof transaction.date === "string" ? transaction.date.slice(0, 32) : "",
      merchant:
        typeof transaction.merchant === "string"
          ? transaction.merchant.slice(0, 200)
          : "",
      amount: transaction.amount,
      type: typeof transaction.type === "string" ? transaction.type.slice(0, 32) : "",
      category:
        typeof transaction.category === "string"
          ? transaction.category.slice(0, 80)
          : "",
    }));
    const historyDates = transactions
      .map((transaction) => transaction.date)
      .filter((date): date is string => typeof date === "string" && date.length > 0)
      .sort();
    const result = await calculateCreditScore(
      {
        ...factors,
        transactions: scoringTransactions,
      },
      authResult.uid,
      {
        transactionCount: transactions.length,
        periodStart: historyDates[0] || "",
        periodEnd: historyDates[historyDates.length - 1] || "",
      }
    );

    return NextResponse.json({
      success: true,
      score: result.creditScore,
      grade: result.riskGrade,
      breakdown: result.scoreBreakdown,
      recommendations: result.recommendations,
      transactionCount: transactions.length,
      factors,
    });
  } catch {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
