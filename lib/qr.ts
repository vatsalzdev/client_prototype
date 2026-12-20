import "server-only";
import QRCode from "qrcode";
import sharp from "sharp";
import { batchPublicUrl } from "./config";

export const QR_ERROR_CORRECTION = "M" as const;
export const QR_MARGIN_MODULES = 4;
export const QR_PNG_SIZE_PX = 2000;
export const QR_COLORS = { dark: "#000000", light: "#ffffff" };

const shared = {
  errorCorrectionLevel: QR_ERROR_CORRECTION,
  margin: QR_MARGIN_MODULES,
  color: QR_COLORS,
};

/** 2000 x 2000 PNG, black on white, error correction M, 4-module quiet zone. */
export async function renderQrPng(slug: string): Promise<Buffer> {
  return QRCode.toBuffer(batchPublicUrl(slug), { ...shared, type: "png", width: QR_PNG_SIZE_PX });
}

/**
 * JPEG and WEBP are re-encodes of the same 2000x2000 PNG so all five formats
 * share identical geometry, quiet zone and colors.
 */
export async function renderQrJpeg(slug: string): Promise<Buffer> {
  const png = await renderQrPng(slug);
  return sharp(png).jpeg({ quality: 95 }).toBuffer();
}

export async function renderQrWebp(slug: string): Promise<Buffer> {
  const png = await renderQrPng(slug);
  return sharp(png).webp({ quality: 95 }).toBuffer();
}

/** Vector SVG with the same encoding settings and an explicit white background. */
export async function renderQrSvg(slug: string): Promise<string> {
  const raw = await QRCode.toString(batchPublicUrl(slug), { ...shared, type: "svg" });
  return makeSvgPrintReady(raw, QR_PNG_SIZE_PX);
}

/**
 * qrcode emits `<svg viewBox="0 0 N N" shape-rendering="crispEdges">` plus a
 * white background path. Add width/height and an XML declaration so the file
 * opens at a predictable physical size in print tools.
 */
export function makeSvgPrintReady(svg: string, sizePx: number): string {
  const withoutXml = svg.replace(/^<\?xml[^>]*\?>\s*/i, "").trim();
  const withSize = withoutXml.replace(/<svg\b([^>]*)>/, (_match, attrs: string) => {
    const cleaned = attrs
      .replace(/\s(?:xmlns|width|height)="[^"]*"/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" ${cleaned}>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n${withSize}\n`;
}
