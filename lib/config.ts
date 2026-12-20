export const DEFAULT_SITE_URL = "http://localhost:3000";
export const DEFAULT_WHATSAPP_NUMBER = "919319437333";
export const DEFAULT_BRAND_SHOP_URL = "https://sohaorganics.in/shop-now";

/** Removes trailing slashes so URLs built from it never contain `//b/...`. */
export function normalizeSiteUrl(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  return (trimmed || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export const siteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const whatsappNumber = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER
).replace(/\D/g, "");

export const brandShopUrl = (
  process.env.NEXT_PUBLIC_BRAND_SHOP_URL || DEFAULT_BRAND_SHOP_URL
).trim();

/** The exact URL encoded into every QR code. Keep this the single builder. */
export function batchPublicUrl(slug: string): string {
  return `${siteUrl}/b/${slug}`;
}

export function whatsAppUrl(text: string, number: string = whatsappNumber): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function reorderMessage(skuName: string, batchId: string): string {
  return `Hi SOHA Organics, I'd like to reorder ${skuName} (Batch ${batchId}).`;
}

export function shopHostname(): string {
  try {
    return new URL(brandShopUrl).hostname.replace(/^www\./, "");
  } catch {
    return "sohaorganics.in";
  }
}
