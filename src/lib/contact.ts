/**
 * Builds the "send a message" link for a business. WhatsApp is used only when the
 * business's Google Maps listing links to a WhatsApp number (stored in `whatsapp`);
 * otherwise the link opens a text message (SMS) to the listed phone number, because
 * a wa.me link to a number that is not on WhatsApp fails for the visitor.
 */
export type Channel = 'whatsapp' | 'sms';

export interface MessageTarget {
  phone: string;
  whatsapp: string | null;
}

export function channelFor(target: MessageTarget): Channel {
  return target.whatsapp ? 'whatsapp' : 'sms';
}

export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function messageHref(target: MessageTarget, text: string): string {
  const body = encodeURIComponent(text);
  if (target.whatsapp) return `https://wa.me/${digitsOnly(target.whatsapp)}?text=${body}`;
  return `sms:${target.phone}?body=${body}`;
}

export function callHref(target: MessageTarget): string {
  return `tel:${target.phone}`;
}

export function isExternalHref(href: string): boolean {
  return href.startsWith('https://');
}
