import { ArrowUpRight, MessageCircle, ScanLine } from "lucide-react";
import { Logo } from "@/components/logo";
import { brandShopUrl, shopHostname, whatsAppUrl } from "@/lib/config";

export default function BatchNotFound() {
  const helpHref = whatsAppUrl(
    "Hi SOHA Organics, I scanned a batch QR code that I couldn’t verify. Could you help me check it?",
  );

  return (
    <main className="mx-auto w-full max-w-[480px] px-4 pb-12 pt-5 sm:px-6 sm:pt-8">
      <header className="flex flex-col items-start gap-1.5">
        <Logo />
        <p className="text-meta text-muted-on-bg">Sustainable. Organic. Healthy. Affordable.</p>
      </header>

      <section className="sheet mt-6 px-5 py-7 sm:px-7 sm:py-8" aria-labelledby="unverified-title">
        <span className="icon-disc" aria-hidden="true">
          <ScanLine size={20} strokeWidth={2} />
        </span>
        <h1
          id="unverified-title"
          className="mt-5 font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.01em] text-ink [text-wrap:balance]"
        >
          We couldn’t verify this batch
        </h1>
        <p className="mt-3 text-ui leading-relaxed text-muted">
          This QR code doesn’t match an active SOHA batch. The code may be damaged, or the batch is no
          longer listed. Send us a photo of the pack on WhatsApp and we’ll check it for you.
        </p>

        <a
          href={helpHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-6 w-full"
        >
          <MessageCircle size={18} strokeWidth={2} aria-hidden="true" />
          Ask us on WhatsApp
        </a>
        <a
          href={brandShopUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost mt-1.5 w-full text-brand"
        >
          Go to {shopHostname()}
          <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
        </a>
      </section>

      <p className="mt-6 text-meta leading-relaxed text-muted-on-bg">
        Sourced from Farmer Producer Organizations. Packed in Noida.
      </p>
    </main>
  );
}
