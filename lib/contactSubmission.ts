import {
  RATE_LIMIT_ERROR,
  consumeContactRateLimit,
  extractContactClientIp,
  hashContactClientIp,
  type ContactRateLimitStore,
} from "./contactRateLimit";

export const CONTACT_SUCCESS_BODY = {
  success: true,
  message: "Contact submitted successfully",
} as const;

export const CONTACT_GENERIC_ERROR = "Unable to submit the contact form. Please try again.";
export const CONTACT_MIN_SUBMIT_MS = 3000;
export const CONTACT_MAX_NAME = 120;
export const CONTACT_MAX_ORGANIZATION = 150;
export const CONTACT_MAX_EMAIL = 254;
export const CONTACT_MAX_SUBJECT = 80;
export const CONTACT_MAX_MESSAGE = 5000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SUBJECTS = new Set([
  "general",
  "media",
  "partnership",
  "volunteer",
  "donation",
  "other",
]);

const BLOCKED_LINK_MARKERS = [
  "http://",
  "https://",
  "www.",
  "share.google",
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "wa.me",
];

const BARE_DOMAIN_PATTERN =
  /(?:^|[\s,;:(])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s]*)?(?=$|[\s,;:)])/i;

const MESSAGE_URL_PATTERN =
  /(?:https?:\/\/[^\s]+|www\.[^\s]+|(?:share\.google|bit\.ly|tinyurl\.com|t\.co|wa\.me)\/[^\s]+)/gi;

export type ContactSubmissionFields = {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
};

export type ContactNotifyPayload = ContactSubmissionFields;

export type ContactHandlerResult = {
  status: number;
  body: Record<string, unknown>;
  headers?: Record<string, string>;
};

export type ContactHandlerDeps = {
  body: unknown;
  headers: Headers;
  store: ContactRateLimitStore;
  env?: Record<string, string | undefined>;
  now?: number;
  notify: (payload: ContactNotifyPayload) => Promise<void>;
  verifyTurnstile?: (input: {
    secret: string;
    token: string;
    remoteip: string;
  }) => Promise<boolean>;
};

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

export function containsBlockedNameOrOrgLink(value: string): boolean {
  const lowered = value.toLowerCase();
  if (BLOCKED_LINK_MARKERS.some((marker) => lowered.includes(marker))) {
    return true;
  }
  return BARE_DOMAIN_PATTERN.test(value);
}

export function extractMessageUrls(message: string): string[] {
  return message.match(MESSAGE_URL_PATTERN) ?? [];
}

export function isBareUrlMessage(message: string): boolean {
  const trimmed = message.trim();
  if (!trimmed) return false;
  const urls = extractMessageUrls(trimmed);
  if (urls.length !== 1) return false;
  return trimmed === urls[0];
}

export function isSilentBotSubmission(body: Record<string, unknown>, now: number): boolean {
  const honeypot = asTrimmedString(body.website) || asTrimmedString(body.companyWebsite);
  if (honeypot) return true;

  const rawLoadedAt = body.formLoadedAt;
  const loadedAt =
    typeof rawLoadedAt === "number"
      ? rawLoadedAt
      : typeof rawLoadedAt === "string" && rawLoadedAt.trim()
        ? Number(rawLoadedAt)
        : Number.NaN;

  if (!Number.isFinite(loadedAt)) return true;
  if (loadedAt > now) return true;
  if (now - loadedAt < CONTACT_MIN_SUBMIT_MS) return true;
  return false;
}

export function validateContactFields(body: Record<string, unknown>):
  | { ok: true; fields: ContactSubmissionFields }
  | { ok: false; error: string } {
  const name = asTrimmedString(body.name);
  const email = asTrimmedString(body.email).toLowerCase();
  const organization = asTrimmedString(body.organization);
  const subject = asTrimmedString(body.subject);
  const message = asTrimmedString(body.message);

  if (!name || !email || !message) {
    return { ok: false, error: "Name, email, and message are required." };
  }
  if (!EMAIL_PATTERN.test(email) || email.length > CONTACT_MAX_EMAIL) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (name.length > CONTACT_MAX_NAME) {
    return { ok: false, error: "Full name must be 120 characters or fewer." };
  }
  if (organization.length > CONTACT_MAX_ORGANIZATION) {
    return { ok: false, error: "Organization must be 150 characters or fewer." };
  }
  if (message.length > CONTACT_MAX_MESSAGE) {
    return { ok: false, error: "Message must be 5000 characters or fewer." };
  }
  if (subject && (subject.length > CONTACT_MAX_SUBJECT || !ALLOWED_SUBJECTS.has(subject))) {
    return { ok: false, error: "Please choose a valid subject." };
  }
  if (!subject) {
    return { ok: false, error: "Please choose a subject." };
  }
  if (containsBlockedNameOrOrgLink(name) || containsBlockedNameOrOrgLink(organization)) {
    return { ok: false, error: "Please remove links from the name and organization fields." };
  }
  if (message.toLowerCase().includes("share.google")) {
    return { ok: false, error: "Please remove blocked links from the message." };
  }
  const urls = extractMessageUrls(message);
  if (urls.length >= 2 || isBareUrlMessage(message)) {
    return { ok: false, error: "Please remove extra links from the message." };
  }

  return {
    ok: true,
    fields: { name, email, organization, subject, message },
  };
}

export async function verifyTurnstileToken(input: {
  secret: string;
  token: string;
  remoteip: string;
}): Promise<boolean> {
  const params = new URLSearchParams();
  params.set("secret", input.secret);
  params.set("response", input.token);
  if (input.remoteip && input.remoteip !== "unknown") {
    params.set("remoteip", input.remoteip);
  }
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  if (!response.ok) return false;
  const data = (await response.json()) as { success?: unknown };
  return data.success === true;
}

export async function handleContactSubmission(
  deps: ContactHandlerDeps,
): Promise<ContactHandlerResult> {
  const now = deps.now ?? Date.now();
  const env = deps.env ?? process.env;
  const body = readBody(deps.body);

  if (isSilentBotSubmission(body, now)) {
    return { status: 200, body: { ...CONTACT_SUCCESS_BODY } };
  }

  const validated = validateContactFields(body);
  if (!validated.ok) {
    return { status: 400, body: { error: validated.error } };
  }

  const clientIp = extractContactClientIp(deps.headers);
  const ipHash = hashContactClientIp(clientIp);
  const rate = await consumeContactRateLimit(deps.store, ipHash, now);
  if (!rate.ok) {
    return {
      status: 429,
      body: { error: RATE_LIMIT_ERROR },
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    };
  }

  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim() ?? "";
  if (turnstileSecret) {
    const token = asTrimmedString(body.turnstileToken);
    if (!token) {
      return { status: 400, body: { error: "Please complete the verification challenge." } };
    }
    const verify = deps.verifyTurnstile ?? verifyTurnstileToken;
    const passed = await verify({
      secret: turnstileSecret,
      token,
      remoteip: clientIp,
    });
    if (!passed) {
      return { status: 400, body: { error: "Verification failed. Please try again." } };
    }
  }

  await deps.notify(validated.fields);
  return { status: 200, body: { ...CONTACT_SUCCESS_BODY } };
}
