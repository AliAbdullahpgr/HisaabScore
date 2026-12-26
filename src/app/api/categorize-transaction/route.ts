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
    const merchantName =
      typeof body?.merchantName === "string"
        ? body.merchantName.slice(0, 200)
        : "";
    const description =
      typeof body?.description === "string"
        ? body.description.slice(0, 500)
        : "";
    const amount = typeof body?.amount === "number" ? body.amount : NaN;

    if (!merchantName || !Number.isFinite(amount)) {
      return NextResponse.json(
        { message: "Invalid transaction details" },
        { status: 400 }
      );
    }

    const { categorizeTransaction } = await import(
      "@/ai/flows/categorize-transactions"
    );
    const result = await categorizeTransaction({
      merchantName,
      amount,
      description,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { message: "Failed to categorize transaction" },
      { status: 500 }
    );
  }
}
