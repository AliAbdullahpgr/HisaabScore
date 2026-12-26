import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { userId, displayName, photoURL } = body ?? {};

    const authResult = await requireFirebaseUser(request, userId);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    const email = authResult.email;
    if (!email) {
      return NextResponse.json(
        { message: "Authenticated account is missing an email address" },
        { status: 400 }
      );
    }

    const safeDisplayName =
      typeof displayName === "string" ? displayName.slice(0, 120) : null;
    const safePhotoURL =
      typeof photoURL === "string" ? photoURL.slice(0, 2048) : null;

    const { createOrUpdateUserProfile } = await import(
      "@/lib/firebase/admin-firestore"
    );
    await createOrUpdateUserProfile(authResult.uid, {
      email,
      displayName: safeDisplayName ?? undefined,
      photoURL: safePhotoURL ?? undefined,
    });

    return NextResponse.json({
      success: true,
      message: "User profile created/updated successfully",
    });
  } catch {
    return NextResponse.json(
      { message: "Failed to create or update user profile" },
      { status: 500 }
    );
  }
}
