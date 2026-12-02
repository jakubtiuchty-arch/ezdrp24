import { prisma } from "@/lib/prisma";
import { isManualInquiryId } from "@/lib/manual-inquiry";
import { NextRequest, NextResponse } from "next/server";
import { generateOfferNumber, getBundleOfferItems, buildOfferPdfHtml, isEducationalInstitution } from "@/lib/offer";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (isManualInquiryId(id)) {
    return new NextResponse("Oferta nie znaleziona", { status: 404 });
  }

  const inquiry = await prisma.inquiry.findUnique({ where: { id } });
  if (!inquiry || !inquiry.variant) {
    return new NextResponse("Oferta nie znaleziona", { status: 404 });
  }

  const items = getBundleOfferItems(inquiry.variant, req.nextUrl.searchParams.get("catalog"));
  if (!items) {
    return new NextResponse("Nieznany wariant", { status: 400 });
  }

  const offerNumber = generateOfferNumber();

  const html = buildOfferPdfHtml({
    offerNumber,
    clientName: inquiry.name || "",
    clientOrg: inquiry.org || "",
    clientEmail: inquiry.email,
    clientPhone: inquiry.phone || undefined,
    items,
    variant: inquiry.variant,
    notes: inquiry.notes || undefined,
    isEdu: inquiry.org ? isEducationalInstitution(inquiry.org) : false,
  });

  if (!html) {
    return new NextResponse("Nieznany wariant", { status: 400 });
  }

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
