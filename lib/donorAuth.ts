export const AUTH_REQUIRED = "Authentication required.";
export const AUTH_INVALID = "Invalid authorization token.";
export const AUTH_FORBIDDEN = "You do not have access to this donor record.";

const MAX_FIREBASE_TOKEN_LENGTH = 16384;
const MAX_PORTAL_GRANT_LENGTH = 4096;

export type AuthFailure = { ok: false; status: 401 | 403; error: string };

export type FirebaseCaller = {
  ok: true;
  guest: false;
  uid: string;
  email: string | null;
};

export type GuestCaller = {
  ok: true;
  guest: true;
  uid: null;
  email: string;
};

export type PortalCaller = FirebaseCaller | GuestCaller;

export type IdTokenClaims = { uid?: string; email?: string };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function bearerToken(authorization: string | null): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(authorization.trim());
  return match?.[1] ?? null;
}

function asRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}

function identityValuePresent(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

export function bodyRequestsDonor(body: unknown): boolean {
  const record = asRecord(body);
  return (
    identityValuePresent(record.userId) ||
    identityValuePresent(record.email) ||
    identityValuePresent(record.userEmail)
  );
}

function emailConflicts(identityEmail: string | null, value: unknown): boolean {
  if (!identityValuePresent(value)) return false;
  if (typeof value !== "string" || !identityEmail) return true;
  return normalizeEmail(value) !== identityEmail;
}

function userIdConflicts(identityUid: string | null, value: unknown): boolean {
  if (!identityValuePresent(value)) return false;
  if (identityUid === null || typeof value !== "string") return true;
  return value !== identityUid;
}

export function requestedDonorConflicts(
  identity: { uid: string | null; email: string | null },
  body: unknown,
): boolean {
  const record = asRecord(body);
  return (
    userIdConflicts(identity.uid, record.userId) ||
    emailConflicts(identity.email, record.email) ||
    emailConflicts(identity.email, record.userEmail)
  );
}

function tokenEmail(email: string | undefined): string | null {
  if (!email) return null;
  const normalized = normalizeEmail(email);
  return normalized.length > 0 ? normalized : null;
}

async function firebaseCallerFromToken(
  token: string,
  body: unknown,
  verifyIdToken: (token: string) => Promise<IdTokenClaims>,
): Promise<FirebaseCaller | AuthFailure> {
  if (token.length > MAX_FIREBASE_TOKEN_LENGTH) {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  let claims: IdTokenClaims;
  try {
    claims = await verifyIdToken(token);
  } catch {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  if (!claims.uid) {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  const caller = {
    uid: claims.uid,
    email: tokenEmail(claims.email),
  };

  if (requestedDonorConflicts(caller, body)) {
    return { ok: false, status: 403, error: AUTH_FORBIDDEN };
  }

  return { ok: true, guest: false, uid: caller.uid, email: caller.email };
}

export async function requireFirebaseUser(options: {
  authorization: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<IdTokenClaims>;
}): Promise<FirebaseCaller | AuthFailure> {
  const header = options.authorization;
  if (!header || header.trim().length === 0) {
    return { ok: false, status: 401, error: AUTH_REQUIRED };
  }

  const token = bearerToken(header);
  if (!token) {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  return firebaseCallerFromToken(token, options.body, options.verifyIdToken);
}

export async function requirePortalCaller(options: {
  authorization: string | null;
  portalGrant: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<IdTokenClaims>;
  readGuestGrant: (token: string) => { email: string } | null;
}): Promise<PortalCaller | AuthFailure> {
  const header = options.authorization;
  if (header && header.trim().length > 0) {
    const token = bearerToken(header);
    if (!token) {
      return { ok: false, status: 401, error: AUTH_INVALID };
    }
    return firebaseCallerFromToken(token, options.body, options.verifyIdToken);
  }

  const grantToken = options.portalGrant?.trim() ?? "";
  if (!grantToken) {
    return { ok: false, status: 401, error: AUTH_REQUIRED };
  }
  if (grantToken.length > MAX_PORTAL_GRANT_LENGTH) {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  const grant = options.readGuestGrant(grantToken);
  if (!grant?.email) {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  const email = normalizeEmail(grant.email);
  if (!email) {
    return { ok: false, status: 401, error: AUTH_INVALID };
  }

  if (requestedDonorConflicts({ uid: null, email }, options.body)) {
    return { ok: false, status: 403, error: AUTH_FORBIDDEN };
  }

  return { ok: true, guest: true, uid: null, email };
}

export type CheckoutCaller =
  | { ok: true; anonymous: true }
  | { ok: true; anonymous: false; uid: string; email: string | null }
  | AuthFailure;

export async function resolveCheckoutCaller(options: {
  authorization: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<IdTokenClaims>;
}): Promise<CheckoutCaller> {
  const header = options.authorization;
  if (header && header.trim().length > 0) {
    const user = await requireFirebaseUser(options);
    if (!user.ok) return user;
    return { ok: true, anonymous: false, uid: user.uid, email: user.email };
  }

  if (bodyRequestsDonor(options.body)) {
    return { ok: false, status: 401, error: AUTH_REQUIRED };
  }

  return { ok: true, anonymous: true };
}
