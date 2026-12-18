import * as admin from "firebase-admin";
import { db } from "@/lib/firebaseAdmin";
import type { DonationLinkPlan } from "@/lib/linkDonations";

export async function applyDonationLinkWrites(plan: DonationLinkPlan): Promise<void> {
  if (plan.donations.length === 0) return;

  const batch = db.batch();
  const userRef = db.collection("users").doc(plan.userId);

  for (const donation of plan.donations) {
    batch.update(db.collection("donations").doc(donation.id), { userId: plan.userId });
    batch.set(
      userRef.collection("payment_history").doc(donation.id),
      {
        amount: donation.amount,
        date: donation.date,
        type: donation.donationType,
        stripePaymentId: donation.stripePaymentId,
      },
      { merge: true },
    );
  }

  const userUpdate: Record<string, unknown> = {
    totalDonated: admin.firestore.FieldValue.increment(plan.totalAmount),
    lastDonationDate: plan.lastDonationDate,
  };
  if (plan.stripeCustomerId) {
    userUpdate.stripeCustomerId = plan.stripeCustomerId;
  }
  batch.set(userRef, userUpdate, { merge: true });
  await batch.commit();
}
