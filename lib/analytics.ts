// Events for the Google Analytics tag loaded by GoogleAnalytics in the locale layout.
// donate_click is the donate page payment button. begin_checkout is the start of
// checkout: that same donate page payment, or an external Zeffy donation link.
// begin_checkout waits on dataLayer until gtag exists, and it uses a beacon so the
// hit can leave before the next page opens.

export const GA_CURRENCY = "USD" as const;
export const GA_TRANSPORT_BEACON = "beacon" as const;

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

export type DonationAnalyticsFrequency = "one-time" | "monthly" | "sponsor";

export type BeginCheckoutParams = {
  currency: typeof GA_CURRENCY;
  source_page: string;
  transport_type: typeof GA_TRANSPORT_BEACON;
  value?: number;
  items?: CheckoutItem[];
  frequency?: DonationAnalyticsFrequency;
  donation_type?: DonationAnalyticsFrequency;
};

export type DonateClickParams = {
  currency: typeof GA_CURRENCY;
  source_page: string;
  value?: number;
  frequency?: DonationAnalyticsFrequency;
  donation_type?: DonationAnalyticsFrequency;
};

export type GenerateLeadParams = {
  form_name: LeadFormName;
  source_page: string;
};

export type AnalyticsParams = BeginCheckoutParams | GenerateLeadParams | DonateClickParams;

export type GtagCommand = (
  command: "event",
  eventName: "begin_checkout" | "generate_lead" | "donate_click",
  params: AnalyticsParams,
) => void;

export type AnalyticsScope = {
  gtag?: unknown;
  dataLayer?: unknown[];
};

const pendingBeginCheckout: BeginCheckoutParams[] = [];
let flushTimer: ReturnType<typeof setInterval> | null = null;
let flushStartedAt = 0;
const FLUSH_LIMIT_MS = 10_000;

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

export function knownDonationFrequency(
  value: string | undefined,
): DonationAnalyticsFrequency | undefined {
  if (value === "one-time" || value === "monthly" || value === "sponsor") return value;
  return undefined;
}

export function buildBeginCheckoutParams(input: {
  sourcePage: string;
  value?: number;
  items?: CheckoutItem[];
  frequency?: string;
  donationType?: string;
}): BeginCheckoutParams {
  const sourcePage = input.sourcePage.trim() || "unknown";
  const value = knownAmount(input.value);
  const frequency = knownDonationFrequency(input.frequency ?? input.donationType);
  const params: BeginCheckoutParams = {
    currency: GA_CURRENCY,
    source_page: sourcePage,
    transport_type: GA_TRANSPORT_BEACON,
  };
  if (frequency) {
    params.frequency = frequency;
    params.donation_type = frequency;
  }
  if (value === undefined) return params;
  params.value = value;
  if (input.items && input.items.length > 0) {
    params.items = input.items;
  }
  return params;
}

export function buildDonateClickParams(input: {
  sourcePage: string;
  value?: number;
  frequency?: string;
  donationType?: string;
}): DonateClickParams {
  const sourcePage = input.sourcePage.trim() || "unknown";
  const value = knownAmount(input.value);
  const frequency = knownDonationFrequency(input.frequency ?? input.donationType);
  const params: DonateClickParams = {
    currency: GA_CURRENCY,
    source_page: sourcePage,
  };
  if (value !== undefined) params.value = value;
  if (frequency) {
    params.frequency = frequency;
    params.donation_type = frequency;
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

export function sendOrQueueBeginCheckout(
  scope: AnalyticsScope,
  params: BeginCheckoutParams,
  queue: BeginCheckoutParams[],
): "sent" | "queued" {
  const gtag = readGtag(scope);
  if (gtag) {
    try {
      gtag("event", "begin_checkout", params);
      return "sent";
    } catch {
      pushBeginCheckoutCommand(scope, params);
      return "sent";
    }
  }
  queue.push(params);
  return "queued";
}

export function flushBeginCheckoutQueue(scope: AnalyticsScope, queue: BeginCheckoutParams[]): number {
  const gtag = readGtag(scope);
  if (!gtag || queue.length === 0) return 0;
  const batch = queue.splice(0);
  let sent = 0;
  for (const params of batch) {
    try {
      gtag("event", "begin_checkout", params);
      sent += 1;
    } catch {
      pushBeginCheckoutCommand(scope, params);
      sent += 1;
    }
  }
  return sent;
}

// Same shape as the Google tag snippet: gtag() pushes its arguments object onto dataLayer.
export function pushBeginCheckoutCommand(scope: AnalyticsScope, params: BeginCheckoutParams): void {
  const layer = scope.dataLayer ?? (scope.dataLayer = []);
  // Command list the Google tag reads from dataLayer: event name, then parameters.
  layer.push(["event", "begin_checkout", params]);
}

export function sendAnalyticsEvent(
  eventName: "generate_lead" | "donate_click",
  params: GenerateLeadParams | DonateClickParams,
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

export function trackDonateClick(input: {
  value?: number;
  frequency?: string;
  donationType?: string;
}): void {
  const scope = browserScope();
  if (!scope) return;
  const params = buildDonateClickParams({
    sourcePage: currentSourcePage(),
    value: input.value,
    frequency: input.frequency,
    donationType: input.donationType,
  });
  const gtag = readGtag(scope);
  if (sendAnalyticsEvent("donate_click", params, gtag)) return;
  const layer = scope.dataLayer ?? (scope.dataLayer = []);
  layer.push(["event", "donate_click", params]);
}

export function trackCheckoutStart(input: {
  value: number;
  items?: CheckoutItem[];
  frequency?: string;
  donationType?: string;
}): void {
  const scope = browserScope();
  if (!scope) return;
  const params = buildBeginCheckoutParams({
    sourcePage: currentSourcePage(),
    value: input.value,
    items: input.items,
    frequency: input.frequency,
    donationType: input.donationType,
  });
  if (sendOrQueueBeginCheckout(scope, params, pendingBeginCheckout) === "queued") {
    ensureFlushTimer();
  }
}

export function trackZeffyCheckout(input?: { value?: number }): void {
  const scope = browserScope();
  if (!scope) return;
  const params = buildBeginCheckoutParams({
    sourcePage: currentSourcePage(),
    value: input?.value,
  });
  if (sendOrQueueBeginCheckout(scope, params, pendingBeginCheckout) === "queued") {
    ensureFlushTimer();
  }
}

// Resolves once a queued begin_checkout has been handed to gtag, or the command is on dataLayer.
export function whenBeginCheckoutSettled(timeoutMs = 2000): Promise<void> {
  const scope = browserScope();
  if (!scope || pendingBeginCheckout.length === 0) return Promise.resolve();
  return new Promise((resolve) => {
    const started = Date.now();
    const timer = setInterval(() => {
      flushBeginCheckoutQueue(scope, pendingBeginCheckout);
      if (pendingBeginCheckout.length === 0 || Date.now() - started >= timeoutMs) {
        clearInterval(timer);
        for (const params of pendingBeginCheckout.splice(0)) {
          pushBeginCheckoutCommand(scope, params);
        }
        resolve();
      }
    }, 50);
  });
}

export function trackGenerateLead(formName: LeadFormName): void {
  const scope = browserScope();
  if (!scope) return;
  sendAnalyticsEvent(
    "generate_lead",
    buildGenerateLeadParams({
      formName,
      sourcePage: currentSourcePage(),
    }),
    readGtag(scope),
  );
}

function ensureFlushTimer(): void {
  if (flushTimer != null || typeof window === "undefined") return;
  flushStartedAt = Date.now();
  flushTimer = setInterval(() => {
    const scope = browserScope();
    if (!scope) return;
    flushBeginCheckoutQueue(scope, pendingBeginCheckout);
    const expired = Date.now() - flushStartedAt >= FLUSH_LIMIT_MS;
    if (!expired && pendingBeginCheckout.length > 0) return;
    if (expired) {
      for (const params of pendingBeginCheckout.splice(0)) {
        pushBeginCheckoutCommand(scope, params);
      }
    }
    if (flushTimer != null) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
  }, 50);
}

function currentSourcePage(): string {
  if (typeof window === "undefined") return "unknown";
  const path = window.location?.pathname;
  if (typeof path !== "string") return "unknown";
  return path.trim() || "unknown";
}

function browserScope(): AnalyticsScope | null {
  if (typeof window === "undefined") return null;
  return window as AnalyticsScope;
}
