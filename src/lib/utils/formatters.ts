/**
 * Formats a number to Indonesian Rupiah string (e.g. 50000 -> "Rp50.000")
 */
export function formatRupiah(amount: number): string {
  if (typeof amount !== "number" || isNaN(amount)) return "Rp0";
  return `Rp${amount.toLocaleString("id-ID")}`;
}

/**
 * Normalizes text into a clean URL slug.
 */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
}

/**
 * Builds a WhatsApp chat deep-link with prefilled text message.
 */
export function buildWhatsAppUrl(phoneNumber: string, messageText: string): string {
  const cleanPhone = phoneNumber.replace(/[^\d]/g, "");
  const encodedText = encodeURIComponent(messageText);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}
