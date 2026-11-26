export {
  defaultCategories as categories,
  defaultCutOptions,
  defaultDeliveryZones as deliveryZones,
  defaultProducts as products,
  defaultSiteSettings as bankDetails,
} from "@shared/defaultStore";

export type {
  CutOption,
  Product,
  ProductCategory,
} from "@shared/defaultStore";

export const formatNaira = (value: number) => `₦${value.toLocaleString("en-NG")}`;

export function toWhatsAppUrl(phone: string, text?: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
  const base = `https://wa.me/${normalized}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function toTelUrl(phone: string): string {
  const digits = phone.replace(/[^0-9+]/g, "");
  if (digits.startsWith("+")) return `tel:${digits}`;
  if (digits.startsWith("0")) return `tel:+234${digits.slice(1)}`;
  return `tel:+${digits}`;
}
