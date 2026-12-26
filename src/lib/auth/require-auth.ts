import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/firebase/admin";

export type AuthenticatedUser = {
  uid: string;
  email?: string;
};

export function unauthorizedResponse() {
  return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
}

export function forbiddenResponse() {
  return NextResponse.json({ message: "Forbidden" }, { status: 403 });
}

export function isNextResponse(
  value: AuthenticatedUser | NextResponse
): value is NextResponse {
  return value instanceof NextResponse;
}

export async function requireFirebaseUser(
  request: NextRequest,
  claimedUserId?: unknown
): Promise<AuthenticatedUser | NextResponse> {
  const header =
    request.headers.get("authorization") || request.headers.get("Authorization");

  if (!header || !header.startsWith("Bearer ")) {
    return unauthorizedResponse();
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    return unauthorizedResponse();
  }

  try {
    const decoded = await requireAdminAuth().verifyIdToken(token);

    if (
      typeof claimedUserId === "string" &&
      claimedUserId.length > 0 &&
      claimedUserId !== decoded.uid
    ) {
      return forbiddenResponse();
    }

    return {
      uid: decoded.uid,
      email: decoded.email,
    };
  } catch {
    return unauthorizedResponse();
  }
}
