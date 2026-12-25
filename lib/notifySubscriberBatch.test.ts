import assert from "node:assert/strict";
import test from "node:test";
import { processNotifySubscriberBatch } from "./notifySubscriberBatch";

function jsonResponse(status: number, body = ""): Response {
  return new Response(body, { status, headers: { "Content-Type": "application/json" } });
}

test("awaits the custom field PUT before workflow enrollment", async () => {
  const order: string[] = [];
  let putFinished = false;

  const result = await processNotifySubscriberBatch({
    body: {
      contacts: [{ id: "contact_1" }],
      titleString: "Recovery",
      fullUrl: "https://www.usalef.org/en/blogs-and-articles/recovery",
      docType: "blog",
    },
    ghlApiKey: "ghl-key",
    ghlWorkflowId: "wf_1",
    sleep: async () => undefined,
    fetchImpl: async (url, options) => {
      if (String(options.method) === "PUT") {
        order.push("put-start");
        await new Promise((resolve) => setTimeout(resolve, 20));
        putFinished = true;
        order.push("put-end");
        return jsonResponse(200, "{}");
      }
      order.push("post");
      assert.equal(putFinished, true);
      assert.match(String(url), /\/workflow\/wf_1$/);
      return jsonResponse(200, "{}");
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(order, ["put-start", "put-end", "post"]);
  assert.equal(result.body.successCount, 1);
});

test("does not enroll a contact when the PUT fails", async () => {
  const methods: string[] = [];
  const result = await processNotifySubscriberBatch({
    body: {
      contacts: [{ id: "contact_2" }],
      titleString: "Recovery",
      fullUrl: "https://www.usalef.org/example",
      docType: "blog",
    },
    ghlApiKey: "ghl-key",
    ghlWorkflowId: "wf_1",
    sleep: async () => undefined,
    fetchImpl: async (_url, options) => {
      methods.push(String(options.method));
      if (String(options.method) === "PUT") return jsonResponse(400, "bad field");
      throw new Error("workflow enrollment should not run after a failed PUT");
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(methods, ["PUT"]);
  assert.equal(result.body.failCount, 1);
  assert.equal(result.body.successCount, 0);
});

test("treats PUT 429 and 5xx responses as transient failures", async () => {
  const result = await processNotifySubscriberBatch({
    body: {
      contacts: [{ id: "contact_3" }],
      titleString: "Recovery",
      fullUrl: "https://www.usalef.org/example",
      docType: "blog",
    },
    ghlApiKey: "ghl-key",
    ghlWorkflowId: "wf_1",
    sleep: async () => undefined,
    fetchImpl: async (_url, options) => {
      if (String(options.method) === "PUT") return jsonResponse(429, "slow down");
      throw new Error("workflow enrollment should not run after a transient PUT failure");
    },
  });

  assert.equal(result.status, 500);
  assert.equal(result.body.failCount, 1);
});
