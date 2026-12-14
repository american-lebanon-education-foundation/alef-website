// Typed events for the Google Analytics tag already loaded by
// GoogleAnalytics in the locale layout. Calls window.gtag and does nothing
// when that function is missing, so a blocked or unloaded tag cannot break a page.

export const GA_CURRENCY = "USD" as const;

export const LEAD_FORM = {
  joinAlef: "join_alef",
  contact: "contact",
  submitArticle: "submit_article",
  petition: "petition",
} as const;

export type LeadFormName = (typeof LEAD_FORM)[keyof typeof LEAD_FORM];

export type CheckoutItem = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
};

export type BeginCheckoutParams = {
  currency: typeof GA_CURRENCY;
  source_page: string;
  value?: number;
  items?: CheckoutItem[];
};

export type GenerateLeadParams = {
  form_name: LeadFormName;
  source_page: string;
};

export type AnalyticsParams = BeginCheckoutParams | GenerateLeadParams;

export type GtagCommand = (
  command: "event",
  eventName: "begin_checkout" | "generate_lead",
  params: AnalyticsParams,
) => void;

type TimeStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const DONATE_CLICK_STORAGE_KEY = "alef_donate_click_at";
export const DONATION_FORM_OPEN_STORAGE_KEY = "alef_donation_form_open_at";

// A donate button click and the donate page that follows are one start.
export const DONATE_CLICK_WINDOW_MS = 30_000;

// Ignores a second open fired immediately after the first, such as a dev remount.
export const DONATION_FORM_OPEN_WINDOW_MS = 2_000;

export type DonationFormOpenPlan = {
  send: boolean;
  clearDonateClick: boolean;
  formOpenAt: number;
};

export function readGtag(scope: object | null | undefined): GtagCommand | null {
  if (scope == null || !("gtag" in scope)) return null;
  const gtag = (scope as { gtag?: unknown }).gtag;
  if (typeof gtag !== "function") return null;
  return gtag as GtagCommand;
}

export function knownAmount(value: number | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return undefined;
  return value;
}

export function buildBeginCheckoutParams(input: {
  sourcePage: string;
  value?: number;
  items?: CheckoutItem[];
}): BeginCheckoutParams {
  const sourcePage = input.sourcePage.trim() || "unknown";
  const value = knownAmount(input.value);
  const params: BeginCheckoutParams = {
    currency: GA_CURRENCY,
    source_page: sourcePage,
  };
  if (value === undefined) return params;
  params.value = value;
  if (input.items && input.items.length > 0) {
    params.items = input.items;
  }
  return params;
}

export function buildGenerateLeadParams(input: {
  formName: LeadFormName;
  sourcePage: string;
}): GenerateLeadParams {
  return {
    form_name: input.formName,
    source_page: input.sourcePage.trim() || "unknown",
  };
}

export function parseStoredTime(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

export function planDonationFormOpen(input: {
  donateClickAt: number | null;
  formOpenAt: number | null;
  now: number;
}): DonationFormOpenPlan {
  const clickIsRecent = isRecent(input.donateClickAt, input.now, DONATE_CLICK_WINDOW_MS);
  const openIsRecent = isRecent(input.formOpenAt, input.now, DONATION_FORM_OPEN_WINDOW_MS);
  return {
    send: !clickIsRecent && !openIsRecent,
    clearDonateClick: clickIsRecent,
    formOpenAt: input.now,
  };
}

export function sendAnalyticsEvent(
  eventName: "begin_checkout" | "generate_lead",
  params: AnalyticsParams,
  gtag: GtagCommand | null,
): boolean {
  if (!gtag) return false;
  try {
    gtag("event", eventName, params);
    return true;
  } catch {
    return false;
  }
}

export function trackDonateStart(input?: { value?: number }): void {
  const sent = emitBeginCheckout({ value: input?.value });
  if (!sent) return;
  writeTime(DONATE_CLICK_STORAGE_KEY, Date.now());
}

export function trackDonationFormOpen(): void {
  const now = Date.now();
  const plan = planDonationFormOpen({
    donateClickAt: readTime(DONATE_CLICK_STORAGE_KEY),
    formOpenAt: readTime(DONATION_FORM_OPEN_STORAGE_KEY),
    now,
  });
  if (plan.clearDonateClick) {
    writeTime(DONATE_CLICK_STORAGE_KEY, null);
  }
  writeTime(DONATION_FORM_OPEN_STORAGE_KEY, plan.formOpenAt);
  if (!plan.send) return;
  emitBeginCheckout({});
}

export function trackCheckoutStart(input: { value: number; items?: CheckoutItem[] }): void {
  emitBeginCheckout({ value: input.value, items: input.items });
}

export function trackGenerateLead(formName: LeadFormName): void {
  const gtag = browserGtag();
  if (!gtag) return;
  sendAnalyticsEvent(
    "generate_lead",
    buildGenerateLeadParams({
      formName,
      sourcePage: currentSourcePage(),
    }),
    gtag,
  );
}

function emitBeginCheckout(input: { value?: number; items?: CheckoutItem[] }): boolean {
  const gtag = browserGtag();
  if (!gtag) return false;
  return sendAnalyticsEvent(
    "begin_checkout",
    buildBeginCheckoutParams({
      sourcePage: currentSourcePage(),
      value: input.value,
      items: input.items,
    }),
    gtag,
  );
}

function isRecent(storedAt: number | null, now: number, windowMs: number): boolean {
  if (storedAt == null) return false;
  const age = now - storedAt;
  return age >= 0 && age <= windowMs;
}

function currentSourcePage(): string {
  if (typeof window === "undefined") return "unknown";
  const path = window.location?.pathname;
  if (typeof path !== "string") return "unknown";
  return path.trim() || "unknown";
}

function browserGtag(): GtagCommand | null {
  if (typeof window === "undefined") return null;
  return readGtag(window);
}

function browserStore(): TimeStore | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function readTime(key: string): number | null {
  const store = browserStore();
  if (!store) return null;
  try {
    return parseStoredTime(store.getItem(key));
  } catch {
    return null;
  }
}

function writeTime(key: string, value: number | null): void {
  const store = browserStore();
  if (!store) return;
  try {
    if (value == null) {
      store.removeItem(key);
      return;
    }
    store.setItem(key, String(value));
  } catch {
    // Private browsing can block storage. The event itself already succeeded or was skipped.
  }
}
