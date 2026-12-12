import assert from "node:assert/strict";
import test from "node:test";
import type { ArticleBlock } from "./articleSubmissionFormat";
import {
  createDeepLProvider,
  createOpenAiProvider,
  parseDeepLTranslations,
  parseOpenAiTranslations,
  resolveTranslationConfig,
  translateArticle,
  type TranslationProvider,
} from "./articleTranslation";

const BLOCKS: ArticleBlock[] = [
  { type: "heading", level: 2, text: "BANKING REFORM" },
  { type: "paragraph", lines: ["Depositors still cannot reach their savings.", "Any delay keeps the economy frozen."] },
  { type: "list", ordered: false, items: ["Name the losses", "Report progress"] },
  { type: "heading", level: 3, text: "What Comes Next" },
  { type: "list", ordered: true, items: ["Restore supply.", "Publish the cost."] },
];

function prefixProvider(): TranslationProvider {
  return {
    async translate(texts, locale) {
      return texts.map((text) => `${locale}:${text}`);
    },
  };
}

test("resolveTranslationConfig stays empty until a provider key is set", () => {
  assert.equal(resolveTranslationConfig({}), null);
  assert.equal(resolveTranslationConfig({ TRANSLATION_PROVIDER: "deepl", OPENAI_API_KEY: "openai-key" }), null);
  assert.equal(resolveTranslationConfig({ TRANSLATION_PROVIDER: "google", DEEPL_API_KEY: "deepl-key" }), null);

  const openai = resolveTranslationConfig({
    TRANSLATION_API_KEY: "generic-key",
    TRANSLATION_BASE_URL: "https://models.example/v1/",
    TRANSLATION_MODEL: "test-model",
  });
  assert.equal(openai?.provider, "openai");
  if (openai?.provider === "openai") {
    assert.equal(openai.apiKey, "generic-key");
    assert.equal(openai.baseUrl, "https://models.example/v1");
    assert.equal(openai.model, "test-model");
  }

  const free = resolveTranslationConfig({ DEEPL_API_KEY: "test-key:fx" });
  assert.equal(free?.provider, "deepl");
  if (free?.provider === "deepl") assert.equal(free.baseUrl, "https://api-free.deepl.com");

  const explicit = resolveTranslationConfig({
    TRANSLATION_PROVIDER: "deepl",
    OPENAI_API_KEY: "openai-key",
    DEEPL_API_KEY: "paid-key",
    DEEPL_API_URL: "https://api.example/v2/translate",
  });
  assert.equal(explicit?.provider, "deepl");
  if (explicit?.provider === "deepl") assert.equal(explicit.baseUrl, "https://api.example/v2/translate");

  const preferred = resolveTranslationConfig({ OPENAI_API_KEY: "openai-key", DEEPL_API_KEY: "paid-key" });
  assert.equal(preferred?.provider, "openai");
});

test("preserves block structure across arabic, spanish, and french", async () => {
  const result = await translateArticle(
    { title: "Lebanon Recovery", excerpt: "A short summary", blocks: BLOCKS },
    { provider: prefixProvider(), logger: () => undefined },
  );
  assert.equal(result.status, "translated");
  assert.match(result.notice, /Auto translated into Arabic \(AR\), Spanish \(ES\), and French \(FR\)/);
  for (const locale of ["ar", "es", "fr"] as const) {
    const fields = result.locales[locale];
    assert.ok(fields);
    assert.equal(fields.title, `${locale}:Lebanon Recovery`);
    assert.equal(fields.excerpt, `${locale}:A short summary`);
    assert.deepEqual(
      fields.blocks.map((block) => block.type),
      BLOCKS.map((block) => block.type),
    );
    assert.equal(fields.blocks[0]?.type, "heading");
    if (fields.blocks[0]?.type === "heading") {
      assert.equal(fields.blocks[0].level, 2);
      assert.equal(fields.blocks[0].text, `${locale}:BANKING REFORM`);
    }
    assert.equal(fields.blocks[1]?.type, "paragraph");
    if (fields.blocks[1]?.type === "paragraph") {
      assert.deepEqual(fields.blocks[1].lines, [
        `${locale}:Depositors still cannot reach their savings.`,
        `${locale}:Any delay keeps the economy frozen.`,
      ]);
    }
    assert.equal(fields.blocks[2]?.type, "list");
    if (fields.blocks[2]?.type === "list") {
      assert.equal(fields.blocks[2].ordered, false);
      assert.deepEqual(fields.blocks[2].items, [`${locale}:Name the losses`, `${locale}:Report progress`]);
    }
    assert.equal(fields.blocks[4]?.type, "list");
    if (fields.blocks[4]?.type === "list") {
      assert.equal(fields.blocks[4].ordered, true);
      assert.deepEqual(fields.blocks[4].items, [`${locale}:Restore supply.`, `${locale}:Publish the cost.`]);
    }
  }
});

test("leaves locales empty when translation is not configured", async () => {
  const result = await translateArticle(
    { title: "Lebanon Recovery", excerpt: "A short summary", blocks: BLOCKS },
    { env: {}, logger: () => undefined },
  );
  assert.equal(result.status, "unconfigured");
  assert.deepEqual(result.locales, {});
  assert.equal(result.notice, "Translation is not configured. This submission is English only.");
});

test("drops a locale when the provider returns the wrong number of strings", async () => {
  const logs: string[] = [];
  const provider: TranslationProvider = {
    async translate(texts, locale) {
      if (locale === "fr") return texts.slice(0, 1);
      if (locale === "es") throw new Error("network down");
      return texts.map((text) => `${locale}:${text}`);
    },
  };
  const result = await translateArticle(
    { title: "Lebanon Recovery", excerpt: "A short summary", blocks: BLOCKS },
    { provider, logger: (message) => logs.push(message) },
  );
  assert.equal(result.status, "partial");
  assert.ok(result.locales.ar);
  assert.equal(result.locales.es, undefined);
  assert.equal(result.locales.fr, undefined);
  assert.match(result.notice, /Arabic \(AR\)/);
  assert.match(result.notice, /Spanish \(ES\) and French \(FR\) were left empty/);
  assert.equal(result.notice.includes("invented"), false);
  assert.equal(logs.length >= 2, true);
});

test("does not invent text when every translation call fails", async () => {
  const provider: TranslationProvider = {
    async translate() {
      throw new Error("provider down");
    },
  };
  const result = await translateArticle(
    { title: "Lebanon Recovery", excerpt: "A short summary", blocks: BLOCKS },
    { provider, logger: () => undefined },
  );
  assert.equal(result.status, "failed");
  assert.deepEqual(result.locales, {});
  assert.match(result.notice, /English only/);
  assert.match(result.notice, /no text was added/);
});

test("rejects a blank translation of a non empty source string", async () => {
  const provider: TranslationProvider = {
    async translate(texts) {
      return texts.map((text, index) => (index === 0 ? "   " : `es:${text}`));
    },
  };
  const result = await translateArticle(
    { title: "Lebanon Recovery", excerpt: "A short summary", blocks: BLOCKS },
    { provider, logger: () => undefined },
  );
  assert.equal(result.status, "failed");
  assert.deepEqual(result.locales, {});
});

test("chunks long articles and keeps every string", async () => {
  const lines = Array.from({ length: 29 }, (_, index) => `Line ${index}`);
  const calls: number[] = [];
  const provider: TranslationProvider = {
    async translate(texts, locale) {
      calls.push(texts.length);
      return texts.map((text) => `${locale}:${text}`);
    },
  };
  const result = await translateArticle(
    {
      title: "Long note",
      excerpt: "Summary",
      blocks: [{ type: "paragraph", lines }],
    },
    { provider, logger: () => undefined },
  );
  assert.deepEqual(calls, [30, 1, 30, 1, 30, 1]);
  assert.equal(result.locales.es?.title, "es:Long note");
  assert.equal(result.locales.fr?.blocks[0]?.type, "paragraph");
  if (result.locales.fr?.blocks[0]?.type === "paragraph") {
    assert.equal(result.locales.fr.blocks[0].lines.length, 29);
    assert.equal(result.locales.fr.blocks[0].lines[28], "fr:Line 28");
  }
});

test("openai provider posts the source strings and keeps the key out of the body", async () => {
  const calls: { url: string; body: string; authorization: string }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const body = String(init?.body);
    const headers = init?.headers as Record<string, string>;
    calls.push({ url: String(input), body, authorization: headers.Authorization });
    const texts = JSON.parse(JSON.parse(body).messages[1].content).texts as string[];
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify({ translations: texts.map((text) => `es:${text}`) }) } }],
      }),
      { status: 200 },
    );
  };
  const provider = createOpenAiProvider(
    { provider: "openai", apiKey: "test-openai-key", baseUrl: "https://example.test/v1", model: "test-model" },
    fetchImpl,
  );
  const translated = await provider.translate(["Banking Reform"], "es");
  assert.deepEqual(translated, ["es:Banking Reform"]);
  assert.equal(calls[0]?.url, "https://example.test/v1/chat/completions");
  assert.equal(calls[0]?.authorization, "Bearer test-openai-key");
  assert.equal(calls[0]?.body.includes("test-openai-key"), false);
  assert.match(calls[0]?.body ?? "", /"model":"test-model"/);
  assert.match(calls[0]?.body ?? "", /Banking Reform/);

  const parsed = parseOpenAiTranslations(
    { choices: [{ message: { content: "```json\n{\"translations\":[\"Hola\"]}\n```" } }] },
    1,
  );
  assert.deepEqual(parsed, ["Hola"]);
  assert.equal(parseOpenAiTranslations({ choices: [{ message: { content: "{\"translations\":[]}" } }] }, 1), null);
});

test("deepl provider sends the target language and preserves order", async () => {
  const calls: { url: string; authorization: string; body: { text: string[]; target_lang: string } }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const body = JSON.parse(String(init?.body)) as { text: string[]; target_lang: string };
    const headers = init?.headers as Record<string, string>;
    calls.push({ url: String(input), authorization: headers.Authorization, body });
    if (body.target_lang === "FR") return new Response("nope", { status: 503 });
    return new Response(
      JSON.stringify({
        translations: body.text.map((text) => ({ text: `${body.target_lang}:${text}`, detected_source_language: "EN" })),
      }),
      { status: 200 },
    );
  };
  const logs: string[] = [];
  const result = await translateArticle(
    { title: "Lebanon Recovery", excerpt: "A short summary", blocks: BLOCKS },
    {
      env: { DEEPL_API_KEY: "test-deepl-key", TRANSLATION_PROVIDER: "deepl" },
      fetchImpl,
      logger: (message) => logs.push(message),
    },
  );
  assert.equal(result.status, "partial");
  assert.equal(result.locales.ar?.title, "AR:Lebanon Recovery");
  assert.equal(result.locales.es?.title, "ES:Lebanon Recovery");
  assert.equal(result.locales.fr, undefined);
  assert.equal(calls[0]?.url, "https://api.deepl.com/v2/translate");
  assert.equal(calls[0]?.authorization, "DeepL-Auth-Key test-deepl-key");
  assert.deepEqual(calls.map((call) => call.body.target_lang), ["AR", "ES", "FR"]);
  assert.equal(logs.some((line) => line.includes("503")), true);
  assert.equal(logs.some((line) => line.includes("test-deepl-key")), false);

  const direct = createDeepLProvider(
    { provider: "deepl", apiKey: "test-deepl-key", baseUrl: "https://api.example/v2/translate" },
    fetchImpl,
  );
  assert.deepEqual(await direct.translate(["Hello"], "ar"), ["AR:Hello"]);
  assert.deepEqual(parseDeepLTranslations({ translations: [{ text: "Bonjour" }] }, 1), ["Bonjour"]);
  assert.equal(parseDeepLTranslations({ translations: [{ text: 1 }] }, 1), null);
});
