import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["processed", "pending", "failed"]);

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireFirebaseUser(request);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    const body = await request.json().catch(() => ({}));
    const documentId =
      typeof body?.documentId === "string" ? body.documentId : "";
    const status = typeof body?.status === "string" ? body.status : "";

    if (!documentId || documentId.length > 128) {
      return NextResponse.json(
        { message: "Document ID is required" },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { message: "Invalid document status" },
        { status: 400 }
      );
    }

    const { documentBelongsToUser, updateDocumentStatus } = await import(
      "@/lib/firebase/admin-firestore"
    );

    const ownsDocument = await documentBelongsToUser(
      authResult.uid,
      documentId
    );
    if (!ownsDocument) {
      return NextResponse.json({ message: "Document not found" }, { status: 404 });
    }

    const extractedTransactionCount =
      typeof body?.extractedTransactionCount === "number"
        ? Math.max(0, Math.min(body.extractedTransactionCount, 10_000))
        : undefined;

    await updateDocumentStatus(
      authResult.uid,
      documentId,
      status as "processed" | "pending" | "failed",
      extractedTransactionCount,
      status === "failed" ? "Document processing failed" : undefined
    );

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: "Failed to update document status" },
      { status: 500 }
    );
  }
}
