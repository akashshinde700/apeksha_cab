// WhatsApp chat link from however a number was typed; 10-digit Indian numbers get the 91 code.
export function waLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, "").replace(/^0/, "");
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const telLink = (n: string) => `tel:+91${n.replace(/\D/g, "").slice(-10)}`;
export const prettyPhone = (n: string) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
