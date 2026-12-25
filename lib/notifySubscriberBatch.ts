export interface ContactItem {
  id: string;
  email?: string;
}

export interface BatchRequestBody {
  contacts: ContactItem[];
  titleString: string;
  fullUrl: string;
  docType: string;
}

export type BatchProcessResult = {
  status: number;
  body: Record<string, unknown>;
};

export type FetchLike = (url: string, options: RequestInit) => Promise<Response>;

export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  fetchImpl: FetchLike = fetch,
  maxRetries = 2,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
): Promise<Response> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetchImpl(url, options);
      if (res.status === 429 || res.status >= 500) {
        if (attempt < maxRetries) {
          const retryAfter = parseInt(res.headers.get("retry-after") || "2", 10);
          const waitMs = Math.max(isNaN(retryAfter) ? 2000 : retryAfter * 1000, (attempt + 1) * 1500);
          console.warn(
            `GHL rate limited / error (${res.status}) on ${url}. Retrying in ${waitMs}ms (attempt ${attempt + 1}/${maxRetries})...`,
          );
          await sleep(waitMs);
          continue;
        }
      }
      return res;
    } catch (err) {
      if (attempt < maxRetries) {
        await sleep((attempt + 1) * 1500);
        continue;
      }
      throw err;
    }
  }
  throw new Error(`Max retries exceeded for ${url}`);
}

function isTransientStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

export async function processNotifySubscriberBatch(input: {
  body: unknown;
  ghlApiKey?: string;
  ghlWorkflowId?: string;
  titleFieldId?: string;
  urlFieldId?: string;
  typeFieldId?: string;
  fetchImpl?: FetchLike;
  sleep?: (ms: number) => Promise<void>;
}): Promise<BatchProcessResult> {
  const body = (input.body ?? {}) as BatchRequestBody;
  const { contacts, titleString, fullUrl, docType } = body;

  if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
    return { status: 400, body: { message: "No contacts provided in batch" } };
  }

  const ghlApiKey = input.ghlApiKey;
  const ghlWorkflowId = input.ghlWorkflowId;

  if (!ghlApiKey || !ghlWorkflowId) {
    console.error("GHL credentials missing in process-batch");
    return { status: 500, body: { message: "Server misconfigured" } };
  }

  const titleFieldId = input.titleFieldId || "lzi73m44OkRj4n88W0Sq";
  const urlFieldId = input.urlFieldId || "bD7A3udgLp5ShHtV24wb";
  const typeFieldId = input.typeFieldId || "TfZuyTZw5LYiZq2Siv5b";
  const fetchImpl = input.fetchImpl ?? fetch;
  const sleep = input.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));

  const customFieldsPayload = [
    { id: titleFieldId, field_value: titleString, value: titleString },
    { id: urlFieldId, field_value: fullUrl, value: fullUrl },
    { id: typeFieldId, field_value: String(docType ?? "").toUpperCase(), value: String(docType ?? "").toUpperCase() },
  ];

  let successCount = 0;
  let failCount = 0;
  let hasTransientFailure = false;

  const CHUNK_SIZE = 5;
  for (let i = 0; i < contacts.length; i += CHUNK_SIZE) {
    const chunk = contacts.slice(i, i + CHUNK_SIZE);

    await Promise.allSettled(
      chunk.map(async (contact) => {
        try {
          const putRes = await fetchWithRetry(
            `https://services.leadconnectorhq.com/contacts/${contact.id}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${ghlApiKey}`,
                Version: "2021-07-28",
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                customFields: customFieldsPayload,
              }),
            },
            fetchImpl,
            2,
            sleep,
          );

          if (!putRes.ok) {
            failCount++;
            if (isTransientStatus(putRes.status)) {
              hasTransientFailure = true;
            }
            const err = await putRes.text();
            console.error(`Failed to update contact ${contact.id}:`, putRes.status, err);
            return;
          }

          const wfRes = await fetchWithRetry(
            `https://services.leadconnectorhq.com/contacts/${contact.id}/workflow/${ghlWorkflowId}`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${ghlApiKey}`,
                Version: "2021-07-28",
                "Content-Type": "application/json",
              },
              body: JSON.stringify({}),
            },
            fetchImpl,
            2,
            sleep,
          );

          if (wfRes.ok) {
            successCount++;
          } else {
            failCount++;
            if (isTransientStatus(wfRes.status)) {
              hasTransientFailure = true;
            }
            const err = await wfRes.text();
            console.error(`Failed to enroll contact ${contact.id}:`, wfRes.status, err);
          }
        } catch (contactErr) {
          failCount++;
          hasTransientFailure = true;
          console.error(`Error processing contact ${contact.id}:`, contactErr);
        }
      }),
    );

    if (i + CHUNK_SIZE < contacts.length) {
      await sleep(300);
    }
  }

  console.log(`QStash Batch processed: ${successCount}/${contacts.length} succeeded (${failCount} failed).`);

  if (hasTransientFailure) {
    return {
      status: 500,
      body: {
        error: "Transient failures during batch processing (rate limit or GHL error)",
        processed: contacts.length,
        successCount,
        failCount,
      },
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      processed: contacts.length,
      successCount,
      failCount,
    },
  };
}
