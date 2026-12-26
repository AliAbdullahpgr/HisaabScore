import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";
import {
  enforceUidAndIpRateLimit,
  getClientIp,
} from "@/lib/security/rate-limit";
import { validateDocumentDataUri } from "@/lib/security/upload";

export const dynamic = "force-dynamic";

const MAX_BODY_CHARS = 12 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireFirebaseUser(request);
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

    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_CHARS) {
      return NextResponse.json(
        { message: "Uploaded document is too large" },
        { status: 413 }
      );
    }

    let body: { document?: unknown; documentId?: unknown } = {};
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }

    const documentId =
      typeof body.documentId === "string" ? body.documentId : "";
    if (!documentId || documentId.length > 128) {
      return NextResponse.json(
        { message: "Document ID is required" },
        { status: 400 }
      );
    }

    try {
      validateDocumentDataUri(body.document);
    } catch (error) {
      const code = error instanceof Error ? error.message : "INVALID_UPLOAD";
      if (code === "UPLOAD_TOO_LARGE") {
        return NextResponse.json(
          { message: "Uploaded document is too large" },
          { status: 413 }
        );
      }
      if (code === "UNSUPPORTED_MEDIA_TYPE") {
        return NextResponse.json(
          { message: "Unsupported file type. Use JPG, PNG, or PDF." },
          { status: 415 }
        );
      }
      return NextResponse.json(
        { message: "Invalid uploaded document" },
        { status: 400 }
      );
    }

    const { documentBelongsToUser } = await import(
      "@/lib/firebase/admin-firestore"
    );
    const ownsDocument = await documentBelongsToUser(
      authResult.uid,
      documentId
    );
    if (!ownsDocument) {
      return NextResponse.json({ message: "Document not found" }, { status: 404 });
    }

    const { extractTransactionsFromDocument } = await import(
      "@/ai/flows/extract-transactions-from-document"
    );
    const result = await extractTransactionsFromDocument(
      { document: body.document as string },
      authResult.uid,
      documentId
    );

    return NextResponse.json({
      success: true,
      transactionCount: result.transactions.length,
    });
  } catch {
    return NextResponse.json(
      { message: "Failed to process document" },
      { status: 500 }
    );
  }
}
