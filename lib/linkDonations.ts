import type { ApiResult } from "./createPortalSession";
import { AUTH_FORBIDDEN, requireFirebaseUser, type IdTokenClaims } from "./donorAuth";

export type StoredDonation = {
  id: string;
  amount?: number;
  date?: { toDate?: () => Date };
  donationType?: string;
  stripeSessionId?: string;
  stripeCustomerId?: string;
};

export type LinkedDonation = {
  id: string;
  amount?: number;
  date: Date;
  donationType: string;
  stripePaymentId: string;
  stripeCustomerId?: string;
};

export type DonationLinkPlan = {
  userId: string;
  donations: LinkedDonation[];
  totalAmount: number;
  lastDonationDate: Date;
  stripeCustomerId?: string;
};

function readDonationDate(date: StoredDonation["date"]): Date {
  const value = date?.toDate?.();
  return value || new Date();
}

export function planDonationLink(uid: string, donations: StoredDonation[]): DonationLinkPlan {
  let totalAmount = 0;
  let latestDate = new Date(0);
  let stripeCustomerId: string | undefined;

  const linked = donations.map((donation) => {
    const donationDate = readDonationDate(donation.date);
    totalAmount += donation.amount || 0;
    if (donationDate > latestDate) latestDate = donationDate;
    const customerId = donation.stripeCustomerId?.trim();
    if (customerId) stripeCustomerId = customerId;

    return {
      id: donation.id,
      amount: donation.amount,
      date: donationDate,
      donationType: donation.donationType || "one-time",
      stripePaymentId: donation.stripeSessionId || donation.id,
      ...(customerId ? { stripeCustomerId: customerId } : {}),
    };
  });

  return {
    userId: uid,
    donations: linked,
    totalAmount,
    lastDonationDate: latestDate,
    ...(stripeCustomerId ? { stripeCustomerId } : {}),
  };
}

export async function linkDonationsResponse(options: {
  authorization: string | null;
  body: unknown;
  verifyIdToken: (token: string) => Promise<IdTokenClaims>;
  findAnonymousDonations: (email: string) => Promise<StoredDonation[]>;
}): Promise<ApiResult & { plan: DonationLinkPlan | null }> {
  const caller = await requireFirebaseUser({
    authorization: options.authorization,
    body: options.body,
    verifyIdToken: options.verifyIdToken,
  });

  if (!caller.ok) {
    return { status: caller.status, body: { error: caller.error }, plan: null };
  }

  if (!caller.email) {
    return { status: 403, body: { error: AUTH_FORBIDDEN }, plan: null };
  }

  const donations = await options.findAnonymousDonations(caller.email);
  if (donations.length === 0) {
    return { status: 200, body: { linked: 0 }, plan: null };
  }

  return {
    status: 200,
    body: { linked: donations.length },
    plan: planDonationLink(caller.uid, donations),
  };
}
