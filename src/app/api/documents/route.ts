import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["receipt", "utility bill", "wallet statement"]);

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireFirebaseUser(request);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    const body = await request.json().catch(() => ({}));
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const type = typeof body?.type === "string" ? body.type : "";
    const uploadDate =
      typeof body?.uploadDate === "string" ? body.uploadDate.slice(0, 32) : "";

    if (!name || name.length > 255) {
      return NextResponse.json(
        { message: "A valid document name is required" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(type)) {
      return NextResponse.json(
        { message: "Unsupported document type" },
        { status: 400 }
      );
    }

    const { createDocument } = await import("@/lib/firebase/admin-firestore");
    const storagePath = `documents/${authResult.uid}/${Date.now()}_${name}`;
    const downloadUrl = `placeholder://no-storage/${storagePath}`;
    const id = await createDocument(
      authResult.uid,
      {
        name,
        uploadDate: uploadDate || new Date().toISOString().split("T")[0],
        type: type as "receipt" | "utility bill" | "wallet statement",
        status: "pending",
      },
      downloadUrl
    );

    return NextResponse.json({ id });
  } catch {
    return NextResponse.json(
      { message: "Failed to create document record" },
      { status: 500 }
    );
  }
}
