import { NextResponse } from "next/server";
import { getActiveBatchBySlug } from "@/lib/batches";
import { storeCreateReportSignedUrl } from "@/lib/store";

export const dynamic = "force-dynamic";

function textError(status: number, message: string) {
  return new NextResponse(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/**
 * Public. Looks up the active batch, creates a fresh 60-minute signed URL for
 * its PDF and redirects (302). The storage path never reaches the browser.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let batch;
  try {
    batch = await getActiveBatchBySlug(slug);
  } catch (error) {
    console.error("Report batch lookup failed:", error);
    return textError(500, "The lab report couldn’t be loaded right now. Try again.");
  }

  if (!batch || !batch.lab_report_path) {
    return textError(404, "No lab report is available for this batch.");
  }

  const signed = await storeCreateReportSignedUrl(batch.lab_report_path);
  if (signed.error) {
    console.error("Report signed URL failed:", signed.error.message);
    return textError(500, "The lab report couldn’t be loaded right now. Try again.");
  }

  const response = NextResponse.redirect(signed.data, 302);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
