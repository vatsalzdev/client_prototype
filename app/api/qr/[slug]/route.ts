import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getActiveBatchBySlug } from "@/lib/batches";
import { renderQrPng, renderQrSvg } from "@/lib/qr";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Keeps the download filename safe even if a batch ID contains spaces or punctuation. */
function filenamePart(value: string): string {
  return value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "batch";
}

function textError(status: number, message: string) {
  return new NextResponse(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // Admin-protected: the route is not under /admin, so it checks the signed cookie itself.
  if (!(await isAdmin())) return textError(401, "Unauthorized");

  const { slug } = await params;
  const format = request.nextUrl.searchParams.get("format") ?? "png";
  if (format !== "png" && format !== "svg") {
    return textError(400, "Unsupported format. Use format=png or format=svg.");
  }

  let batch;
  try {
    batch = await getActiveBatchBySlug(slug);
  } catch (error) {
    console.error("QR batch lookup failed:", error);
    return textError(500, "Could not generate the QR code right now.");
  }
  if (!batch) return textError(404, "Batch not found.");

  const filename = `SOHA-${filenamePart(batch.batch_id)}.${format}`;

  try {
    if (format === "png") {
      const png = await renderQrPng(batch.slug);
      return new NextResponse(new Uint8Array(png), {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Content-Length": String(png.length),
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const svg = await renderQrSvg(batch.slug);
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("QR render failed:", error);
    return textError(500, "Could not generate the QR code right now.");
  }
}
