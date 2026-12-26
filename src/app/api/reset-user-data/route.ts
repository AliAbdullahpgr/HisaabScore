import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const authResult = await requireFirebaseUser(request, body?.userId);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    const { resetUserData } = await import("@/lib/firebase/admin-firestore");
    await resetUserData(authResult.uid);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: "Failed to reset user data" },
      { status: 500 }
    );
  }
}
