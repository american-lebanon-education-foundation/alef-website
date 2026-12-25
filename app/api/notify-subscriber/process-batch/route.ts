import { NextResponse } from "next/server";
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";
import { processNotifySubscriberBatch } from "@/lib/notifySubscriberBatch";

export const maxDuration = 60;

async function handler(req: Request) {
  try {
    const body = await req.json();
    const result = await processNotifySubscriberBatch({
      body,
      ghlApiKey: process.env.GHL_API_KEY,
      ghlWorkflowId: process.env.GHL_NOTIFY_WORKFLOW_ID,
      titleFieldId: process.env.GHL_FIELD_ID_POST_TITLE,
      urlFieldId: process.env.GHL_FIELD_ID_POST_URL,
      typeFieldId: process.env.GHL_FIELD_ID_POST_TYPE,
    });
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    console.error("Error in notify-subscriber/process-batch:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}

export const POST =
  process.env.NODE_ENV === "development" ? handler : verifySignatureAppRouter(handler);
