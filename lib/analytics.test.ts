import assert from "node:assert/strict";
import test from "node:test";
import {
  GA_CURRENCY,
  GA_TRANSPORT_BEACON,
  LEAD_FORM,
  buildBeginCheckoutParams,
  buildGenerateLeadParams,
  flushBeginCheckoutQueue,
  knownAmount,
  pushBeginCheckoutCommand,
  readGtag,
  sendAnalyticsEvent,
  sendOrQueueBeginCheckout,
  buildDonateClickParams,
  knownDonationFrequency,
  trackCheckoutStart,
  trackDonateClick,
  trackGenerateLead,
  trackZeffyCheckout,
  type AnalyticsScope,
  type BeginCheckoutParams,
  type GtagCommand,
} from "./analytics";

type RecordedCall = {
  command: string;
  eventName: string;
  params: Record<string, unknown>;
};

function withBrowser(
  setup: { pathname: string; gtag?: GtagCommand | null },
  run: (calls: RecordedCall[]) => void,
) {
  const calls: RecordedCall[] = [];
  const gtag: GtagCommand = (command, eventName, params) => {
    calls.push({ command, eventName, params: params as Record<string, unknown> });
  };
  const previousWindow = global.window;
  Object.defineProperty(global, "window", {
    configurable: true,
    value: {
      location: { pathname: setup.pathname },
      dataLayer: [] as unknown[],
      gtag: setup.gtag === null ? undefined : (setup.gtag ?? gtag),
    },
  });
  try {
    run(calls);
  } finally {
    if (previousWindow === undefined) {
      Reflect.deleteProperty(global, "window");
    } else {
      Object.defineProperty(global, "window", {
        configurable: true,
        value: previousWindow,
      });
    }
  }
}

test("readGtag returns null when gtag is missing or not a function", () => {
  assert.equal(readGtag(undefined), null);
  assert.equal(readGtag(null), null);
  assert.equal(readGtag({}), null);
  assert.equal(readGtag({ gtag: "loaded" }), null);
  assert.equal(typeof readGtag({ gtag: () => undefined }), "function");
});

test("known amounts are finite numbers above zero", () => {
  assert.equal(knownAmount(undefined), undefined);
  assert.equal(knownAmount(Number.NaN), undefined);
  assert.equal(knownAmount(Number.POSITIVE_INFINITY), undefined);
  assert.equal(knownAmount(0), undefined);
  assert.equal(knownAmount(-10), undefined);
  assert.equal(knownAmount(100), 100);
  assert.equal(knownAmount(12.5), 12.5);
});

test("begin_checkout includes USD, the source page, and a beacon", () => {
  const params = buildBeginCheckoutParams({ sourcePage: "  /ar/donate  ", value: 40 });
  assert.equal(params.currency, GA_CURRENCY);
  assert.equal(params.source_page, "/ar/donate");
  assert.equal(params.transport_type, GA_TRANSPORT_BEACON);
  assert.equal(params.value, 40);
});

test("begin_checkout omits value and items until the amount is known", () => {
  const items = [
    { item_id: "donation_monthly", item_name: "Donation monthly", price: 25, quantity: 1 },
  ];
  const withoutValue = buildBeginCheckoutParams({ sourcePage: "/donate", value: 0, items });
  assert.equal("value" in withoutValue, false);
  assert.equal("items" in withoutValue, false);
  assert.equal(withoutValue.transport_type, "beacon");

  const withValue = buildBeginCheckoutParams({ sourcePage: "/donate", value: 25, items });
  assert.equal(withValue.value, 25);
  assert.deepEqual(withValue.items, items);
});

test("blank source pages are recorded as unknown", () => {
  assert.equal(buildBeginCheckoutParams({ sourcePage: "   " }).source_page, "unknown");
  assert.equal(
    buildGenerateLeadParams({ formName: LEAD_FORM.contact, sourcePage: "" }).source_page,
    "unknown",
  );
});

test("generate_lead names the form and the source page", () => {
  assert.deepEqual(
    buildGenerateLeadParams({ formName: LEAD_FORM.submitArticle, sourcePage: "/fr/submit-article" }),
    { form_name: "submit_article", source_page: "/fr/submit-article" },
  );
});

test("sendAnalyticsEvent no-ops when gtag is missing and swallows gtag errors", () => {
  const params = buildGenerateLeadParams({ formName: LEAD_FORM.joinAlef, sourcePage: "/" });
  assert.equal(sendAnalyticsEvent("generate_lead", params, null), false);
  const throwingGtag: GtagCommand = () => {
    throw new Error("tag blocked");
  };
  assert.equal(sendAnalyticsEvent("generate_lead", params, throwingGtag), false);
});

test("a ready gtag receives begin_checkout once", () => {
  const calls: RecordedCall[] = [];
  const scope: AnalyticsScope = {
    dataLayer: [],
    gtag: ((command, eventName, params) => {
      calls.push({ command, eventName, params: params as Record<string, unknown> });
    }) as GtagCommand,
  };
  const params = buildBeginCheckoutParams({ sourcePage: "/donate", value: 100 });
  const queue: BeginCheckoutParams[] = [];
  assert.equal(sendOrQueueBeginCheckout(scope, params, queue), "sent");
  assert.deepEqual(queue, []);
  assert.deepEqual(scope.dataLayer, []);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].eventName, "begin_checkout");
  assert.equal(calls[0].params.currency, "USD");
  assert.equal(calls[0].params.value, 100);
  assert.equal(calls[0].params.transport_type, "beacon");
  assert.equal(calls[0].params.source_page, "/donate");
});

test("begin_checkout waits in a queue when gtag is missing and flushes once", () => {
  const calls: RecordedCall[] = [];
  const scope: AnalyticsScope = { dataLayer: [] };
  const params = buildBeginCheckoutParams({ sourcePage: "/hezbollah-accountability-act", value: 500 });
  const queue: BeginCheckoutParams[] = [];
  assert.equal(sendOrQueueBeginCheckout(scope, params, queue), "queued");
  assert.equal(flushBeginCheckoutQueue(scope, queue), 0);
  assert.equal(calls.length, 0);
  assert.deepEqual(queue, [params]);

  scope.gtag = ((command, eventName, eventParams) => {
    calls.push({ command, eventName, params: eventParams as Record<string, unknown> });
  }) as GtagCommand;
  assert.equal(flushBeginCheckoutQueue(scope, queue), 1);
  assert.deepEqual(queue, []);
  assert.equal(flushBeginCheckoutQueue(scope, queue), 0);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].params.value, 500);
  assert.equal(calls[0].params.transport_type, "beacon");
});

test("a throwing gtag still leaves one dataLayer command", () => {
  const scope: AnalyticsScope = {
    dataLayer: [],
    gtag: () => {
      throw new Error("blocked");
    },
  };
  const params = buildBeginCheckoutParams({ sourcePage: "/donate", value: 20 });
  const queue: BeginCheckoutParams[] = [];
  assert.doesNotThrow(() => {
    assert.equal(sendOrQueueBeginCheckout(scope, params, queue), "sent");
  });
  assert.deepEqual(queue, []);
  assert.equal(scope.dataLayer?.length, 1);
  const command = scope.dataLayer?.[0] as ArrayLike<unknown>;
  assert.equal(command[0], "event");
  assert.equal(command[1], "begin_checkout");
  assert.equal((command[2] as BeginCheckoutParams).transport_type, "beacon");
  assert.equal((command[2] as BeginCheckoutParams).value, 20);
});

test("pushBeginCheckoutCommand matches the gtag arguments queue", () => {
  const scope: AnalyticsScope = {};
  const params = buildBeginCheckoutParams({ sourcePage: "/donate", value: 15 });
  pushBeginCheckoutCommand(scope, params);
  const command = scope.dataLayer?.[0] as ArrayLike<unknown>;
  assert.equal(command.length, 3);
  assert.equal(command[0], "event");
  assert.equal(command[1], "begin_checkout");
  assert.equal((command[2] as BeginCheckoutParams).currency, "USD");
  assert.equal((command[2] as BeginCheckoutParams).transport_type, "beacon");
});

test("checkout start sends value, currency, and a beacon when gtag exists", () => {
  withBrowser({ pathname: "/ar/donate" }, (calls) => {
    const items = [
      { item_id: "donation_one-time", item_name: "Donation one time", price: 100, quantity: 1 },
    ];
    trackCheckoutStart({ value: 100, items });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].eventName, "begin_checkout");
    assert.equal(calls[0].params.value, 100);
    assert.equal(calls[0].params.currency, "USD");
    assert.equal(calls[0].params.transport_type, "beacon");
    assert.equal(calls[0].params.source_page, "/ar/donate");
    assert.deepEqual(calls[0].params.items, items);
  });
});

test("known donation frequencies are the three donate page options", () => {
  assert.equal(knownDonationFrequency("one-time"), "one-time");
  assert.equal(knownDonationFrequency("monthly"), "monthly");
  assert.equal(knownDonationFrequency("sponsor"), "sponsor");
  assert.equal(knownDonationFrequency("weekly"), undefined);
  assert.equal(knownDonationFrequency(undefined), undefined);
});

test("begin_checkout includes frequency and donation_type when checkout starts", () => {
  const params = buildBeginCheckoutParams({
    sourcePage: "/donate",
    value: 250,
    frequency: "monthly",
    donationType: "monthly",
  });
  assert.equal(params.currency, "USD");
  assert.equal(params.value, 250);
  assert.equal(params.frequency, "monthly");
  assert.equal(params.donation_type, "monthly");
});

test("donate_click includes value, USD, frequency, and donation_type", () => {
  const params = buildDonateClickParams({
    sourcePage: "/es/donate",
    value: 100,
    frequency: "one-time",
    donationType: "one-time",
  });
  assert.equal(params.currency, "USD");
  assert.equal(params.value, 100);
  assert.equal(params.frequency, "one-time");
  assert.equal(params.donation_type, "one-time");
  assert.equal(params.source_page, "/es/donate");
});

test("a donate page checkout sends donate_click once and begin_checkout once", () => {
  withBrowser({ pathname: "/donate" }, (calls) => {
    trackDonateClick({ value: 500, frequency: "monthly", donationType: "monthly" });
    trackCheckoutStart({
      value: 500,
      frequency: "monthly",
      donationType: "monthly",
      items: [{ item_id: "donation_monthly", item_name: "Donation - monthly", price: 500, quantity: 1 }],
    });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].eventName, "donate_click");
    assert.equal(calls[0].params.value, 500);
    assert.equal(calls[0].params.currency, "USD");
    assert.equal(calls[0].params.frequency, "monthly");
    assert.equal(calls[0].params.donation_type, "monthly");
    assert.equal(calls[1].eventName, "begin_checkout");
    assert.equal(calls[1].params.value, 500);
    assert.equal(calls[1].params.currency, "USD");
    assert.equal(calls[1].params.frequency, "monthly");
    assert.equal(calls[1].params.donation_type, "monthly");
    assert.equal(calls.filter((call) => call.eventName === "donate_click").length, 1);
    assert.equal(calls.filter((call) => call.eventName === "begin_checkout").length, 1);
  });
});

test("donate_click falls back to dataLayer when gtag is missing", () => {
  withBrowser({ pathname: "/fr/donate", gtag: null }, () => {
    trackDonateClick({ value: 1000, frequency: "one-time", donationType: "one-time" });
    const layer = (global.window as { dataLayer?: unknown[] }).dataLayer ?? [];
    assert.equal(layer.length, 1);
    const command = layer[0] as ArrayLike<unknown>;
    assert.equal(command[0], "event");
    assert.equal(command[1], "donate_click");
    assert.equal((command[2] as { value: number }).value, 1000);
    assert.equal((command[2] as { currency: string }).currency, "USD");
    assert.equal((command[2] as { frequency: string }).frequency, "one-time");
  });
});

test("a Zeffy click sends begin_checkout with the tier amount when it is known", () => {
  withBrowser({ pathname: "/hezbollah-accountability-act" }, (calls) => {
    trackZeffyCheckout({ value: 2500 });
    trackZeffyCheckout();
    assert.equal(calls[0].params.value, 2500);
    assert.equal(calls[0].params.transport_type, "beacon");
    assert.equal("value" in calls[1].params, false);
    assert.equal(calls[1].params.currency, "USD");
    assert.equal(calls[1].params.source_page, "/hezbollah-accountability-act");
  });
});

test("generate_lead is sent only when gtag exists", () => {
  withBrowser({ pathname: "/contact", gtag: null }, () => {
    assert.doesNotThrow(() => trackGenerateLead(LEAD_FORM.contact));
  });
  withBrowser({ pathname: "/contact" }, (calls) => {
    trackGenerateLead(LEAD_FORM.petition);
    assert.deepEqual(calls, [
      {
        command: "event",
        eventName: "generate_lead",
        params: { form_name: "petition", source_page: "/contact" },
      },
    ]);
  });
});
