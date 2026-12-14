import Link from "next/link";
import { COPY } from "@/lib/stateConfirm/copy";

export function PrivacyLink() {
  return (
    <Link
      href="/privacy"
      prefetch={false}
      referrerPolicy="no-referrer"
      className="inline-flex min-h-11 items-center font-oswald text-base text-foreground underline decoration-foreground/40 underline-offset-4 hover:text-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BF0A30]"
    >
      {COPY.privacy}
    </Link>
  );
}
