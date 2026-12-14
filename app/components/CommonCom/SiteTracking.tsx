"use client";

import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";
import { isStateConfirmPath } from "@/lib/stateConfirm/pageGate";
import DeferredChatWidget from "./DeferredChatWidget";

// The state confirmation route does not load analytics, ads tags, or the chat widget.
export default function SiteTracking() {
  const pathname = usePathname();
  if (isStateConfirmPath(pathname)) return null;

  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || "";
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <>
      <Analytics />
      <GoogleAnalytics gaId={gaId} />
      {gtmId ? <GoogleTagManager gtmId={gtmId} /> : null}
      <DeferredChatWidget />
    </>
  );
}
