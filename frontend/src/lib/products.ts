import { AppWindow, BookOpen, Briefcase, Cloud, FileSpreadsheet, Globe, Monitor, type LucideIcon } from 'lucide-react';
import type { Platform, PricingModel, Product, ProductType } from './types';

export interface TypeInfo {
  label: string;
  plural: string;
  group: 'software' | 'download' | 'service';
  icon: LucideIcon;
  /** Card cover gradient. */
  cover: string;
}

export const PRODUCT_TYPES: Record<ProductType, TypeInfo> = {
  saas: { label: 'SaaS', plural: 'SaaS products', group: 'software', icon: Cloud, cover: 'from-sky-600 to-primary-900' },
  web_app: { label: 'Web app', plural: 'Web apps', group: 'software', icon: Globe, cover: 'from-indigo-500 to-primary-900' },
  desktop_app: { label: 'Desktop app', plural: 'Desktop apps', group: 'software', icon: Monitor, cover: 'from-slate-600 to-primary-900' },
  template: { label: 'Template', plural: 'Templates', group: 'download', icon: FileSpreadsheet, cover: 'from-emerald-600 to-primary-800' },
  ebook: { label: 'Ebook', plural: 'Ebooks', group: 'download', icon: BookOpen, cover: 'from-amber-500 to-primary-800' },
  solution: { label: 'Solution / service', plural: 'Solutions & services', group: 'service', icon: Briefcase, cover: 'from-primary-600 to-primary-900' },
};

export const TYPE_ORDER: ProductType[] = ['saas', 'web_app', 'desktop_app', 'solution', 'template', 'ebook'];

export const isSoftware = (t: ProductType) => PRODUCT_TYPES[t]?.group === 'software';

export const PLATFORMS: Record<Platform, string> = {
  web: 'Web browser',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  ios: 'iOS',
  android: 'Android',
};

export const PRICING_MODELS: Record<PricingModel, { label: string; hint: string }> = {
  one_time: { label: 'One-time purchase', hint: 'Sold through the cart and Paystack checkout. Attach files to deliver downloads.' },
  subscription: { label: 'Subscription', hint: 'Visitors are sent to the app’s website to sign up and pay there.' },
  free: { label: 'Free', hint: 'Visitors are sent to the app’s website (or download page).' },
  quote: { label: 'Request a quote', hint: 'Visitors are sent to the contact form with the product name filled in.' },
};

/** Which pricing models make sense for each type. */
export function pricingModelsFor(t: ProductType): PricingModel[] {
  if (isSoftware(t)) return ['subscription', 'one_time', 'free', 'quote'];
  if (t === 'solution') return ['quote', 'one_time'];
  return ['one_time'];
}

export const pricingOf = (p: Pick<Product, 'pricing_model'>): PricingModel => p.pricing_model ?? 'one_time';

export function formatMoney(cents: number, currency = 'NGN') {
  try {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toLocaleString()}`;
  }
}

/** "₦9,000 / month", "Free", "From ₦250,000", "Custom pricing". */
export function priceLabel(p: Pick<Product, 'price_cents' | 'currency' | 'pricing_model' | 'billing_period'>) {
  const model = pricingOf(p);
  if (model === 'free') return 'Free';
  if (model === 'quote') return p.price_cents > 0 ? `From ${formatMoney(p.price_cents, p.currency)}` : 'Custom pricing';
  if (model === 'subscription') {
    if (!p.price_cents) return 'See plans';
    return `${formatMoney(p.price_cents, p.currency)} / ${p.billing_period === 'year' ? 'year' : 'month'}`;
  }
  return formatMoney(p.price_cents, p.currency);
}

/** "https://app.ledgerly.io/login" -> "app.ledgerly.io" */
export function domainOf(url?: string | null) {
  if (!url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export interface ProductAction {
  kind: 'cart' | 'external' | 'contact';
  label: string;
  href?: string;
}

/** The main button for a product, by pricing model. */
export function primaryAction(p: Product): ProductAction {
  const model = pricingOf(p);
  const custom = p.cta_label?.trim();
  if (model === 'quote') {
    return { kind: 'contact', label: custom || 'Request a quote', href: `/contact?subject=${encodeURIComponent(`Enquiry: ${p.title}`)}` };
  }
  if ((model === 'subscription' || model === 'free') && p.app_url) {
    const fallback = model === 'free' ? (p.type === 'desktop_app' ? 'Download free' : 'Get started free') : 'Start now';
    return { kind: 'external', label: custom || fallback, href: p.app_url };
  }
  if (model === 'subscription' || model === 'free') {
    // No website set yet: fall back to the contact form rather than a dead button.
    return { kind: 'contact', label: custom || 'Contact us', href: `/contact?subject=${encodeURIComponent(p.title)}` };
  }
  return { kind: 'cart', label: custom || (p.type === 'desktop_app' ? 'Buy licence' : 'Add to cart') };
}

export const typeIcon = (t: ProductType) => PRODUCT_TYPES[t]?.icon ?? AppWindow;
