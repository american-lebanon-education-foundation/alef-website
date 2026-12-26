import { NextResponse } from "next/server";
import { getContactRateLimitStore } from "@/lib/contactRateLimitFirestore";
import {
  CONTACT_GENERIC_ERROR,
  handleContactSubmission,
  type ContactNotifyPayload,
} from "@/lib/contactSubmission";

async function notifyContactToGhl(payload: ContactNotifyPayload): Promise<void> {
  const ghlApiKey = process.env.GHL_API_KEY;
  const ghlLocationId = process.env.GHL_LOCATION_ID;

  if (!ghlApiKey || !ghlLocationId) {
    return;
  }

  const nameParts = payload.name ? payload.name.split(" ") : [""];
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ");

  const ghlBody: Record<string, unknown> = {
    email: payload.email,
    firstName,
    lastName,
    locationId: ghlLocationId,
    customFields: [
      {
        key: "alef_website_message",
        value: payload.message || "",
      },
      {
        key: "alef_website_subject",
        value: payload.subject || "",
      },
      {
        key: "alef_website_organization",
        value: payload.organization || "",
      },
    ],
  };

  if (payload.organization) {
    ghlBody.companyName = payload.organization;
  }

  try {
    const ghlResponse = await fetch("https://services.leadconnectorhq.com/contacts/upsert", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ghlApiKey}`,
        Version: "2021-07-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(ghlBody),
    });

    if (!ghlResponse.ok) {
      console.error("GHL API Error in Contact:", ghlResponse.status, await ghlResponse.text());
    } else {
      const ghlData = await ghlResponse.json();
      const contactId = ghlData?.contact?.id;

      if (contactId) {
        try {
          await fetch(`https://services.leadconnectorhq.com/contacts/${contactId}/tags`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${ghlApiKey}`,
              Version: "2021-07-28",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              tags: ["alef contact form"],
            }),
          });
          console.log("Successfully appended tag to GHL contact");
        } catch (tagErr) {
          console.error("Error adding tag to GHL contact:", tagErr);
        }
      }
      console.log("Successfully added/updated contact in GHL from contact page");
    }
  } catch (ghlErr) {
    console.error("Error sending contact to GHL:", ghlErr);
  }
}

export async function POST(req: Request) {
  try {
    let body: unknown = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const result = await handleContactSubmission({
      body,
      headers: req.headers,
      store: getContactRateLimitStore(),
      env: process.env,
      notify: notifyContactToGhl,
    });

    return NextResponse.json(result.body, {
      status: result.status,
      headers: result.headers,
    });
  } catch (error: unknown) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: CONTACT_GENERIC_ERROR }, { status: 500 });
  }
}
