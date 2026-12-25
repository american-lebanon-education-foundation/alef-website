import { normalizePortalEmail } from "./portalGrantToken";
import {
  consumeVerificationCode,
  evaluateSendCode,
  generatePortalVerificationCode,
  recordSendAttempt,
  storeIssuedCode,
  type PortalVerificationStore,
} from "./portalVerification";
import { portalGrantSecret, signPortalGrantToken } from "./portalGrantToken";

export const UNIFORM_SEND_RESPONSE = {
  success: true,
  message: "Verification code sent.",
} as const;

export type PortalVerifyResult = {
  status: number;
  body: Record<string, unknown>;
};

export type PortalVerifyDeps = {
  body: unknown;
  store: PortalVerificationStore;
  findStripeCustomer: (email: string) => Promise<boolean>;
  sendVerificationEmail: (email: string, code: string) => Promise<void>;
  grantSecret?: string | null;
  now?: number;
  generateCode?: () => string;
};

function readBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

export async function handlePortalVerify(deps: PortalVerifyDeps): Promise<PortalVerifyResult> {
  const body = readBody(deps.body);
  const email = body.email;
  const code = body.code;
  const action = body.action;
  const now = deps.now ?? Date.now();

  if (typeof email !== "string" || !email.includes("@")) {
    return { status: 400, body: { error: "Valid email is required" } };
  }

  const normalizedEmail = normalizePortalEmail(email);
  if (!normalizedEmail) {
    return { status: 400, body: { error: "Valid email is required" } };
  }

  if (action === "send") {
    const sendDecision = await evaluateSendCode(deps.store, normalizedEmail, now);
    if (!sendDecision.ok) {
      return { status: sendDecision.status, body: { error: sendDecision.error } };
    }

    const hasCustomer = await deps.findStripeCustomer(normalizedEmail);
    if (hasCustomer) {
      const verificationCode = (deps.generateCode ?? generatePortalVerificationCode)();
      await storeIssuedCode(deps.store, normalizedEmail, verificationCode, now);
      try {
        await deps.sendVerificationEmail(normalizedEmail, verificationCode);
      } catch (error) {
        console.error(
          "Portal verification email failed:",
          error instanceof Error ? error.message : "unknown error",
        );
      }
    } else {
      await recordSendAttempt(deps.store, normalizedEmail, now);
    }

    return { status: 200, body: { ...UNIFORM_SEND_RESPONSE } };
  }

  if (action === "verify") {
    const secret = deps.grantSecret === undefined ? portalGrantSecret() : deps.grantSecret;
    if (!secret) {
      return { status: 500, body: { error: "Unable to complete verification." } };
    }

    const verified = await consumeVerificationCode(deps.store, normalizedEmail, code, now);
    if (!verified.ok) {
      return { status: verified.status, body: { error: verified.error } };
    }

    const portalGrantToken = signPortalGrantToken({
      email: verified.email,
      secret,
      now,
    });

    return { status: 200, body: { verified: true, portalGrantToken } };
  }

  return { status: 400, body: { error: "Invalid action." } };
}
