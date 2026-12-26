import { NextRequest, NextResponse } from "next/server";
import {
  isNextResponse,
  requireFirebaseUser,
} from "@/lib/auth/require-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { reportId, userId } = body ?? {};

    const authResult = await requireFirebaseUser(request, userId);
    if (isNextResponse(authResult)) {
      return authResult;
    }

    if (!reportId || typeof reportId !== "string" || reportId.length > 128) {
      return NextResponse.json(
        { message: "Report ID is required" },
        { status: 400 }
      );
    }

    const { getCreditReport } = await import("@/lib/firebase/admin-firestore");
    const reportData = await getCreditReport(authResult.uid, reportId);

    if (!reportData) {
      return NextResponse.json({ message: "Report not found" }, { status: 404 });
    }

    if (reportData.userId && reportData.userId !== authResult.uid) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { generateProfessionalPDF } = await import("@/lib/pdf-generator");
    const pdfBuffer = await generateProfessionalPDF(reportData as any);

    return new NextResponse(pdfBuffer as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="credit-report-${reportId.substring(
          0,
          8
        )}.pdf"`,
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
