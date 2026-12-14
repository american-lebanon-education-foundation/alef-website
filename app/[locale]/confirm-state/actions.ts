"use server";

import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { COPY } from "@/lib/stateConfirm/copy";
import { isStateConfirmPageEnabled } from "@/lib/stateConfirm/flag";
import { isSecureRequest } from "@/lib/stateConfirm/security";
import { createStateConfirmStore } from "@/lib/stateConfirm/store";
import { submitStateConfirmation } from "@/lib/stateConfirm/submit";

export type ConfirmFormState =
  | { status: "idle" }
  | { status: "saved" }
  | { status: "rejected"; message: string };

export async function confirmStateAction(
  _previous: ConfirmFormState,
  formData: FormData
): Promise<ConfirmFormState> {
  if (!isStateConfirmPageEnabled()) notFound();

  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || headerList.get("x-real-ip")?.trim() || null;
  const tokenField = formData.get("token");
  const stateField = formData.get("state");

  const result = await submitStateConfirmation({
    enabled: true,
    token: typeof tokenField === "string" ? tokenField : null,
    value: typeof stateField === "string" ? stateField : null,
    ip,
    now: new Date(),
    https: isSecureRequest({
      proto: headerList.get("x-forwarded-proto"),
      host: headerList.get("x-forwarded-host") ?? headerList.get("host"),
    }),
    store: createStateConfirmStore(),
  });

  if (result.status === "disabled") notFound();
  if (result.status === "saved") return { status: "saved" };
  return { status: "rejected", message: result.message || COPY.unavailable };
}
