"use client";

import { useActionState } from "react";
import { STATE_OPTIONS } from "@/lib/stateConfirm/allowlist";
import { COPY } from "@/lib/stateConfirm/copy";
import { confirmStateAction, type ConfirmFormState } from "./actions";
import { PrivacyLink } from "./PrivacyLink";

const initialState: ConfirmFormState = { status: "idle" };

export function ConfirmStateForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(confirmStateAction, initialState);
  const selectId = "state-of-residence";
  const helpId = "state-of-residence-help";
  const errorId = "state-of-residence-error";
  const describedBy = state.status === "rejected" ? `${helpId} ${errorId}` : helpId;

  if (state.status === "saved") {
    return (
      <div className="mt-8">
        <p role="status" className="font-oswald text-base leading-relaxed">
          {COPY.thanks}
        </p>
        <div className="mt-6">
          <PrivacyLink />
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8" aria-busy={pending}>
      <input type="hidden" name="token" value={token} autoComplete="off" />
      <label htmlFor={selectId} className="block font-oswald text-base font-medium">
        {COPY.label}
      </label>
      <p id={helpId} className="mt-2 font-oswald text-base font-light leading-relaxed text-foreground/80">
        {COPY.helper}
      </p>
      <select
        id={selectId}
        name="state"
        required
        defaultValue=""
        aria-describedby={describedBy}
        autoComplete="address-level1"
        className="mt-4 min-h-11 w-full rounded-none border border-foreground/30 bg-[#ffffff] px-3 py-3 font-oswald text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0A30]"
      >
        <option value="">{COPY.placeholder}</option>
        {STATE_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
      {state.status === "rejected" ? (
        <p id={errorId} role="alert" className="mt-4 font-oswald text-base leading-relaxed text-red">
          {state.message}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-none bg-red px-6 py-3 font-oswald text-base font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:opacity-70"
        >
          {COPY.button}
        </button>
        <PrivacyLink />
      </div>
    </form>
  );
}
