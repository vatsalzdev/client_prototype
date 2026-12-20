import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getActiveBatchBySlug } from "@/lib/batches";
import { renderQrJpeg, renderQrPng, renderQrSvg, renderQrWebp } from "@/lib/qr";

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

type FormatDef = {
  /** filename extension, e.g. "png" | "jpeg" | "webp" | "svg" */
  extension: string;
  contentType: string;
  /** render(slug) resolves to the file bytes */
  render: (slug: string) => Promise<Buffer | string>;
};

/**
 * Supported formats: png, jpeg (also "jpg" as an alias), webp, svg.
 * "jpg" is an alias for "jpeg"; both use the .jpg extension.
 */
const FORMATS: Record<string, FormatDef> = {
  png: { extension: "png", contentType: "image/png", render: renderQrPng },
  jpeg: { extension: "jpg", contentType: "image/jpeg", render: renderQrJpeg },
  jpg: { extension: "jpg", contentType: "image/jpeg", render: renderQrJpeg },
  webp: { extension: "webp", contentType: "image/webp", render: renderQrWebp },
  svg: { extension: "svg", contentType: "image/svg+xml; charset=utf-8", render: renderQrSvg },
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // Admin-protected: the route is not under /admin, so it checks the signed cookie itself.
  if (!(await isAdmin())) return textError(401, "Unauthorized");

  const { slug } = await params;
  const format = request.nextUrl.searchParams.get("format") ?? "png";
  const def = FORMATS[format];
  if (!def) {
    return textError(400, `Unsupported format. Use one of: ${Object.keys(FORMATS).join(", ")}.`);
  }

  let batch;
  try {
    batch = await getActiveBatchBySlug(slug);
  } catch (error) {
    console.error("QR batch lookup failed:", error);
    return textError(500, "Could not generate the QR code right now.");
  }
  if (!batch) return textError(404, "Batch not found.");

  const filename = `SOHA-${filenamePart(batch.batch_id)}.${def.extension}`;

  try {
    const result = await def.render(slug);
    if (typeof result === "string") {
      return new NextResponse(result, {
        status: 200,
        headers: {
          "Content-Type": def.contentType,
          "Content-Length": String(Buffer.byteLength(result)),
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    return new NextResponse(new Uint8Array(result), {
      status: 200,
      headers: {
        "Content-Type": def.contentType,
        "Content-Length": String(result.length),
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
