import assert from "node:assert/strict";
import test from "node:test";
import {
  DONATE_CLICK_STORAGE_KEY,
  DONATE_CLICK_WINDOW_MS,
  DONATION_FORM_OPEN_WINDOW_MS,
  GA_CURRENCY,
  LEAD_FORM,
  buildBeginCheckoutParams,
  buildGenerateLeadParams,
  knownAmount,
  parseStoredTime,
  planDonationFormOpen,
  readGtag,
  sendAnalyticsEvent,
  trackCheckoutStart,
  trackDonateStart,
  trackDonationFormOpen,
  trackGenerateLead,
  type GtagCommand,
} from "./analytics";

type RecordedCall = {
  command: string;
  eventName: string;
  params: Record<string, unknown>;
};

function createStore() {
  const map = new Map<string, string>();
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

function withBrowser(
  setup: { pathname: string; gtag?: GtagCommand | undefined },
  run: (store: ReturnType<typeof createStore>, calls: RecordedCall[]) => void,
) {
  const store = createStore();
  const calls: RecordedCall[] = [];
  const gtag: GtagCommand =
    setup.gtag ??
    ((command, eventName, params) => {
      calls.push({ command, eventName, params: params as Record<string, unknown> });
    });
  const previousWindow = global.window;
  Object.defineProperty(global, "window", {
    configurable: true,
    value: {
      location: { pathname: setup.pathname },
      sessionStorage: store,
      gtag: setup.gtag === undefined ? gtag : setup.gtag,
    },
  });
  try {
    run(store, calls);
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

test("begin_checkout always includes USD and the source page", () => {
  const params = buildBeginCheckoutParams({ sourcePage: "  /ar/donate  " });
  assert.deepEqual(params, {
    currency: GA_CURRENCY,
    source_page: "/ar/donate",
  });
  assert.equal("value" in params, false);
  assert.equal("items" in params, false);
});

test("begin_checkout adds value and items only when the amount is known", () => {
  const items = [
    { item_id: "donation_monthly", item_name: "Donation monthly", price: 25, quantity: 1 },
  ];
  assert.deepEqual(buildBeginCheckoutParams({ sourcePage: "/donate", value: 25, items }), {
    currency: "USD",
    source_page: "/donate",
    value: 25,
    items,
  });
  const withoutValue = buildBeginCheckoutParams({ sourcePage: "/donate", value: 0, items });
  assert.equal("value" in withoutValue, false);
  assert.equal("items" in withoutValue, false);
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
  const params = buildBeginCheckoutParams({ sourcePage: "/donate" });
  assert.equal(sendAnalyticsEvent("begin_checkout", params, null), false);
  const throwingGtag: GtagCommand = () => {
    throw new Error("tag blocked");
  };
  assert.equal(sendAnalyticsEvent("begin_checkout", params, throwingGtag), false);
});

test("sendAnalyticsEvent forwards the event when gtag exists", () => {
  const calls: RecordedCall[] = [];
  const gtag: GtagCommand = (command, eventName, params) => {
    calls.push({ command, eventName, params: params as Record<string, unknown> });
  };
  const params = buildGenerateLeadParams({ formName: LEAD_FORM.joinAlef, sourcePage: "/" });
  assert.equal(sendAnalyticsEvent("generate_lead", params, gtag), true);
  assert.deepEqual(calls, [{ command: "event", eventName: "generate_lead", params }]);
});

test("stored times ignore empty and non numeric values", () => {
  assert.equal(parseStoredTime(null), null);
  assert.equal(parseStoredTime(""), null);
  assert.equal(parseStoredTime("soon"), null);
  assert.equal(parseStoredTime("1700000000000"), 1700000000000);
});

test("donation form open is skipped after a recent donate click or a recent open", () => {
  const now = 1_000_000;
  const afterClick = planDonationFormOpen({
    donateClickAt: now - DONATE_CLICK_WINDOW_MS,
    formOpenAt: null,
    now,
  });
  assert.equal(afterClick.send, false);
  assert.equal(afterClick.clearDonateClick, true);

  const staleClick = planDonationFormOpen({
    donateClickAt: now - DONATE_CLICK_WINDOW_MS - 1,
    formOpenAt: null,
    now,
  });
  assert.equal(staleClick.send, true);
  assert.equal(staleClick.clearDonateClick, false);

  const repeatOpen = planDonationFormOpen({
    donateClickAt: null,
    formOpenAt: now - DONATION_FORM_OPEN_WINDOW_MS,
    now,
  });
  assert.equal(repeatOpen.send, false);

  const laterOpen = planDonationFormOpen({
    donateClickAt: null,
    formOpenAt: now - DONATION_FORM_OPEN_WINDOW_MS - 1,
    now,
  });
  assert.equal(laterOpen.send, true);
});

test("browser helpers no-op when gtag is missing", () => {
  withBrowser({ pathname: "/es/sponsors", gtag: undefined }, (store, calls) => {
    const scope = global.window as { gtag?: unknown };
    scope.gtag = undefined;
    trackDonateStart();
    trackDonationFormOpen();
    trackCheckoutStart({ value: 50 });
    trackGenerateLead(LEAD_FORM.contact);
    assert.deepEqual(calls, []);
    assert.equal(store.getItem(DONATE_CLICK_STORAGE_KEY), null);
  });
});

test("a donate click is not followed by a second form open event", () => {
  withBrowser({ pathname: "/fr" }, (store, calls) => {
    trackDonateStart();
    assert.equal(calls.length, 1);
    assert.equal(calls[0].eventName, "begin_checkout");
    assert.deepEqual(calls[0].params, {
      currency: "USD",
      source_page: "/fr",
    });
    assert.equal(typeof store.getItem(DONATE_CLICK_STORAGE_KEY), "string");

    (global.window.location as { pathname: string }).pathname = "/fr/donate";
    trackDonationFormOpen();
    assert.equal(calls.length, 1);
    assert.equal(store.getItem(DONATE_CLICK_STORAGE_KEY), null);
  });
});

test("opening the donate page directly sends begin_checkout once", () => {
  withBrowser({ pathname: "/donate" }, (_store, calls) => {
    trackDonationFormOpen();
    trackDonationFormOpen();
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].params, {
      currency: "USD",
      source_page: "/donate",
    });
  });
});

test("checkout start sends the known amount and does not require a prior click", () => {
  withBrowser({ pathname: "/ar/donate" }, (_store, calls) => {
    const items = [
      { item_id: "donation_one-time", item_name: "Donation one time", price: 100, quantity: 1 },
    ];
    trackCheckoutStart({ value: 100, items });
    assert.deepEqual(calls, [
      {
        command: "event",
        eventName: "begin_checkout",
        params: {
          currency: "USD",
          source_page: "/ar/donate",
          value: 100,
          items,
        },
      },
    ]);
  });
});

test("a Zeffy tier click includes the known amount", () => {
  withBrowser({ pathname: "/hezbollah-accountability-act" }, (_store, calls) => {
    trackDonateStart({ value: 500 });
    assert.equal(calls[0].params.value, 500);
    assert.equal(calls[0].params.currency, "USD");
    assert.equal(calls[0].params.source_page, "/hezbollah-accountability-act");
  });
});

test("generate_lead is sent only through the helper when gtag exists", () => {
  withBrowser({ pathname: "/contact" }, (_store, calls) => {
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

test("a throwing gtag does not escape the browser helpers", () => {
  const throwing: GtagCommand = () => {
    throw new Error("blocked");
  };
  withBrowser({ pathname: "/donate", gtag: throwing }, () => {
    assert.doesNotThrow(() => trackDonateStart({ value: 20 }));
    assert.doesNotThrow(() => trackDonationFormOpen());
    assert.doesNotThrow(() => trackCheckoutStart({ value: 20 }));
    assert.doesNotThrow(() => trackGenerateLead(LEAD_FORM.submitArticle));
  });
});
