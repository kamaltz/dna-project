const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

export function whatsappUrl(message: string) {
  if (!phone || !/^62[0-9]{8,13}$/.test(phone)) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 32 32"
      fill="currentColor"
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinejoin="round"
        d="M5.2 22.5a12.6 12.6 0 1 1 4.4 4.3L3.2 28.6z"
      />
      <path d="M11.3 9.2h1.1c.5 0 .7.2.9.7l1.3 3.1c.2.5.1.8-.2 1.2l-1 1.2c-.2.2-.2.4 0 .7a11.4 11.4 0 0 0 5 4.2c.4.2.6.1.8-.2l1.4-1.7c.3-.4.6-.4 1-.2l3 1.4c.4.2.5.4.5.8-.1 1.9-1.3 3.2-3.3 3.5-2.4.4-6.5-1.6-9.3-4.5-2.2-2.3-3.7-4.7-3.7-6.6 0-1.7 1.4-3.6 2.5-3.6Z" />
    </svg>
  );
}

export function WhatsAppBubble() {
  const href = whatsappUrl(
    "Halo DNA Projects! Saya melihat portofolio Anda dan ingin berkonsultasi. Boleh dibantu memilih layanan yang sesuai dengan kebutuhan saya? Terima kasih!",
  );
  if (!href) return null;
  return (
    <a
      className="whatsapp-bubble"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat dengan DNA Projects di WhatsApp (tab baru)"
      title="Chat via WhatsApp"
    >
      <WhatsAppIcon />
    </a>
  );
}
