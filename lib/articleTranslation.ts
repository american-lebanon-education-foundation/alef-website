import { singleLine, type ArticleBlock } from "./articleSubmissionFormat";

export const TARGET_LOCALES = ["ar", "es", "fr", "pt"] as const;
export type TargetLocale = (typeof TARGET_LOCALES)[number];

const LOCALE_LANGUAGE: Record<TargetLocale, { name: string; deepl: string; label: string }> = {
  ar: { name: "Arabic", deepl: "AR", label: "Arabic (AR)" },
  es: { name: "Spanish", deepl: "ES", label: "Spanish (ES)" },
  fr: { name: "French", deepl: "FR", label: "French (FR)" },
  pt: { name: "Portuguese", deepl: "PT-BR", label: "Portuguese (PT)" },
};

const UNCONFIGURED_NOTICE =
  "Translation is not configured. This submission is English only.";
const FAILED_NOTICE =
  "Translation did not complete. This submission is English only, and no text was added for Arabic, Spanish, French, or Portuguese.";
const EMPTY_NOTICE =
  "There is no text to translate. Arabic, Spanish, French, and Portuguese were left empty.";

const TRANSLATION_CHUNK = 30;

export type TranslatedFields = {
  title: string;
  excerpt: string;
  blocks: ArticleBlock[];
};

export type ArticleTranslationInput = {
  title: string;
  excerpt: string;
  blocks: ArticleBlock[];
};

export type ArticleTranslationResult = {
  status: "translated" | "partial" | "unconfigured" | "failed";
  locales: Partial<Record<TargetLocale, TranslatedFields>>;
  notice: string;
};

export interface TranslationProvider {
  translate(texts: string[], target: TargetLocale): Promise<string[]>;
}

export type OpenAiTranslationConfig = {
  provider: "openai";
  apiKey: string;
  baseUrl: string;
  model: string;
};

export type DeepLTranslationConfig = {
  provider: "deepl";
  apiKey: string;
  baseUrl: string;
};

export type GeminiTranslationConfig = {
  provider: "gemini";
  apiKey: string;
  model: string;
};

export type TranslationConfig = OpenAiTranslationConfig | DeepLTranslationConfig | GeminiTranslationConfig;

export type ExcerptSource = "submitted" | "generated" | "fallback";

export interface SummaryGenerator {
  summarize(title: string, body: string): Promise<string>;
}

type FetchLike = typeof fetch;

function report(logger: ((message: string) => void) | undefined, message: string) {
  if (logger) logger(message);
  else console.error(message);
}

function joinLabels(labels: string[]): string {
  if (labels.length <= 1) return labels[0] ?? "";
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
}

export function translationNotice(status: ArticleTranslationResult["status"], locales: TargetLocale[]): string {
  if (status === "unconfigured") return UNCONFIGURED_NOTICE;
  if (status === "failed" || locales.length === 0) return FAILED_NOTICE;
  const done = joinLabels(locales.map((locale) => LOCALE_LANGUAGE[locale].label));
  if (status === "translated") {
    return `Auto translated into ${done}. A native speaker should review each language before publishing.`;
  }
  const missing = TARGET_LOCALES.filter((locale) => !locales.includes(locale));
  const missingLabels = joinLabels(missing.map((locale) => LOCALE_LANGUAGE[locale].label));
  const verb = missing.length === 1 ? "was" : "were";
  return `Auto translated into ${done}. ${missingLabels} ${verb} left empty because translation failed. A native speaker should review the translated text before publishing.`;
}

export function failedTranslationResult(): ArticleTranslationResult {
  return { status: "failed", locales: {}, notice: FAILED_NOTICE };
}

function trimUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function openaiConfig(env: Record<string, string | undefined>, apiKey: string): OpenAiTranslationConfig {
  const base = env.OPENAI_BASE_URL?.trim() || env.TRANSLATION_BASE_URL?.trim() || "https://api.openai.com/v1";
  const model = env.OPENAI_TRANSLATION_MODEL?.trim() || env.TRANSLATION_MODEL?.trim() || "gpt-4o-mini";
  return { provider: "openai", apiKey, baseUrl: trimUrl(base), model };
}

function deeplConfig(env: Record<string, string | undefined>, apiKey: string): DeepLTranslationConfig {
  const configured = env.DEEPL_API_URL?.trim();
  const base = configured || (apiKey.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com");
  return { provider: "deepl", apiKey, baseUrl: trimUrl(base) };
}

function geminiConfig(env: Record<string, string | undefined>, apiKey: string): GeminiTranslationConfig {
  const model = env.GEMINI_TRANSLATION_MODEL?.trim() || "gemini-2.5-flash";
  return { provider: "gemini", apiKey, model };
}

export function resolveTranslationConfig(env: Record<string, string | undefined>): TranslationConfig | null {
  const explicit = env.TRANSLATION_PROVIDER?.trim().toLowerCase() ?? "";
  const openaiKey = env.OPENAI_API_KEY?.trim() || env.TRANSLATION_API_KEY?.trim() || "";
  const geminiKey = env.GEMINI_API_KEY?.trim() || "";
  const deeplKey = env.DEEPL_API_KEY?.trim() || "";
  if (explicit === "deepl") return deeplKey ? deeplConfig(env, deeplKey) : null;
  if (explicit === "gemini") return geminiKey ? geminiConfig(env, geminiKey) : null;
  if (explicit === "openai" || explicit === "openai-compatible") {
    return openaiKey ? openaiConfig(env, openaiKey) : null;
  }
  if (explicit) return null;
  if (openaiKey) return openaiConfig(env, openaiKey);
  if (geminiKey) return geminiConfig(env, geminiKey);
  if (deeplKey) return deeplConfig(env, deeplKey);
  return null;
}

function stripFence(value: string): string {
  const trimmed = value.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1] : trimmed;
}

export function parseOpenAiTranslations(payload: unknown, expected: number): string[] | null {
  if (!payload || typeof payload !== "object") return null;
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const content = (choices[0] as { message?: { content?: unknown } }).message?.content;
  if (typeof content !== "string") return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFence(content));
  } catch {
    return null;
  }
  const translations = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object"
      ? (parsed as { translations?: unknown }).translations
      : null;
  if (!Array.isArray(translations) || translations.length !== expected) return null;
  if (translations.some((item) => typeof item !== "string")) return null;
  return translations as string[];
}

export function parseDeepLTranslations(payload: unknown, expected: number): string[] | null {
  if (!payload || typeof payload !== "object") return null;
  const translations = (payload as { translations?: unknown }).translations;
  if (!Array.isArray(translations) || translations.length !== expected) return null;
  const texts: string[] = [];
  for (const item of translations) {
    if (!item || typeof item !== "object" || typeof (item as { text?: unknown }).text !== "string") {
      return null;
    }
    texts.push((item as { text: string }).text);
  }
  return texts;
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`Translation request failed (${response.status})`);
  }
  try {
    return await response.json();
  } catch {
    throw new Error("Translation response was not valid JSON");
  }
}

const MAX_TRANSLATION_ATTEMPTS = 4;

export function translationRetryDelayMs(
  attemptIndex: number,
  retryAfter: string | null,
  random: () => number = Math.random,
): number {
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) return Math.min(8000, Math.max(0, Math.round(seconds * 1000)));
    const when = Date.parse(retryAfter);
    if (!Number.isNaN(when)) return Math.min(8000, Math.max(0, when - Date.now()));
  }
  const base = 1000 * 2 ** attemptIndex;
  const jitter = Math.floor(Math.min(1, Math.max(0, random())) * 250);
  return base + jitter;
}

export const translationRetryHooks: {
  sleep: (ms: number) => Promise<void>;
  random: () => number;
} = {
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random: () => Math.random(),
};

async function fetchTranslation(fetchImpl: FetchLike, url: string, init: RequestInit): Promise<Response> {
  let response: Response | null = null;
  let waited = 0;
  for (let attempt = 0; attempt < MAX_TRANSLATION_ATTEMPTS; attempt += 1) {
    response = await fetchImpl(url, {
      ...init,
      signal: AbortSignal.timeout(15000),
    });
    if (response.status !== 429 && response.status !== 503) return response;
    if (attempt === MAX_TRANSLATION_ATTEMPTS - 1) return response;
    const delay = Math.min(
      translationRetryDelayMs(attempt, response.headers.get("retry-after"), translationRetryHooks.random),
      8000 - waited,
    );
    if (delay <= 0) return response;
    waited += delay;
    await translationRetryHooks.sleep(delay);
  }
  if (!response) throw new Error("Translation request failed");
  return response;
}

export function createOpenAiProvider(config: OpenAiTranslationConfig, fetchImpl: FetchLike = fetch): TranslationProvider {
  return {
    async translate(texts, target) {
      const response = await fetchTranslation(fetchImpl, `${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: config.model,
          temperature: 0,
          messages: [
            {
              role: "system",
              content: `You are a professional translator. Translate every input string from English into ${LOCALE_LANGUAGE[target].name}. Return a JSON object with a "translations" array of strings. The array length and order must match the input exactly. Preserve names, numbers, and punctuation. Do not add commentary or extra items.`,
            },
            { role: "user", content: JSON.stringify({ texts }) },
          ],
        }),
      });
      const parsed = parseOpenAiTranslations(await readJson(response), texts.length);
      if (!parsed) throw new Error("Translation response did not match the source text.");
      return parsed;
    },
  };
}

export function createDeepLProvider(config: DeepLTranslationConfig, fetchImpl: FetchLike = fetch): TranslationProvider {
  const url = config.baseUrl.endsWith("/v2/translate")
    ? config.baseUrl
    : `${config.baseUrl}/v2/translate`;
  return {
    async translate(texts, target) {
      const response = await fetchTranslation(fetchImpl, url, {
        method: "POST",
        headers: {
          Authorization: `DeepL-Auth-Key ${config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: texts,
          source_lang: "EN",
          target_lang: LOCALE_LANGUAGE[target].deepl,
        }),
      });
      const parsed = parseDeepLTranslations(await readJson(response), texts.length);
      if (!parsed) throw new Error("Translation response did not match the source text.");
      return parsed;
    },
  };
}

const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export function geminiResponseText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const candidates = (payload as { candidates?: unknown }).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0 || !candidates[0] || typeof candidates[0] !== "object") {
    return null;
  }
  const parts = (candidates[0] as { content?: { parts?: unknown } }).content?.parts;
  if (!Array.isArray(parts)) return null;
  const text = parts
    .map((part) => {
      if (!part || typeof part !== "object") return "";
      return typeof (part as { text?: unknown }).text === "string" ? (part as { text: string }).text : "";
    })
    .join("")
    .trim();
  return text || null;
}

export function parseGeminiTranslations(payload: unknown, expected: number): string[] | null {
  const text = geminiResponseText(payload);
  if (!text) return null;
  return parseOpenAiTranslations({ choices: [{ message: { content: text } }] }, expected);
}

async function geminiGenerate(config: GeminiTranslationConfig, fetchImpl: FetchLike, system: string, user: string): Promise<string> {
  const url = `${GEMINI_ENDPOINT}/${encodeURIComponent(config.model)}:generateContent`;
  const delaysMs = [1500, 3000];
  let lastError: unknown;

  for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
    try {
      const response = await fetchTranslation(fetchImpl, url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0, responseMimeType: "application/json" },
        }),
      });
      const text = geminiResponseText(await readJson(response));
      if (!text) throw new Error("Translation response did not match the source text.");
      return text;
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      if (attempt < delaysMs.length && message.includes("(429)")) {
        await new Promise((resolve) => setTimeout(resolve, delaysMs[attempt]));
        continue;
      }
      throw error;
    }
  }

  throw lastError;
}

export function createGeminiProvider(config: GeminiTranslationConfig, fetchImpl: FetchLike = fetch): TranslationProvider {
  return {
    async translate(texts, target) {
      const text = await geminiGenerate(
        config,
        fetchImpl,
        `You are a professional translator. Translate every input string from English into ${LOCALE_LANGUAGE[target].name}. Return a JSON object with a "translations" array of strings. The array length and order must match the input exactly. Preserve names, numbers, and punctuation. Do not add commentary or extra items.`,
        JSON.stringify({ texts }),
      );
      const parsed = parseOpenAiTranslations({ choices: [{ message: { content: text } }] }, texts.length);
      if (!parsed) throw new Error("Translation response did not match the source text.");
      return parsed;
    },
  };
}

export function createTranslationProvider(config: TranslationConfig, fetchImpl: FetchLike = fetch): TranslationProvider {
  if (config.provider === "deepl") return createDeepLProvider(config, fetchImpl);
  if (config.provider === "gemini") return createGeminiProvider(config, fetchImpl);
  return createOpenAiProvider(config, fetchImpl);
}

function flattenArticle(input: ArticleTranslationInput): string[] {
  const texts = [input.title, input.excerpt];
  for (const block of input.blocks) {
    if (block.type === "heading") texts.push(block.text);
    else if (block.type === "paragraph") texts.push(...block.lines);
    else texts.push(...block.items);
  }
  return texts;
}

function applyTranslation(input: ArticleTranslationInput, texts: string[]): TranslatedFields | null {
  if (texts.length !== flattenArticle(input).length) return null;
  let index = 0;
  const title = texts[index] ?? "";
  index += 1;
  const excerpt = texts[index] ?? "";
  index += 1;
  const blocks: ArticleBlock[] = [];
  for (const block of input.blocks) {
    if (block.type === "heading") {
      blocks.push({ type: "heading", level: block.level, text: texts[index] ?? "" });
      index += 1;
    } else if (block.type === "paragraph") {
      const lines = block.lines.map(() => {
        const line = texts[index] ?? "";
        index += 1;
        return line;
      });
      blocks.push({ type: "paragraph", lines });
    } else {
      const items = block.items.map(() => {
        const item = texts[index] ?? "";
        index += 1;
        return item;
      });
      blocks.push({ type: "list", ordered: block.ordered, items });
    }
  }
  return { title, excerpt, blocks };
}

async function translateStrings(
  provider: TranslationProvider,
  texts: string[],
  target: TargetLocale,
): Promise<string[] | null> {
  const translated: string[] = [];
  for (let offset = 0; offset < texts.length; offset += TRANSLATION_CHUNK) {
    const chunk = texts.slice(offset, offset + TRANSLATION_CHUNK);
    const result = await provider.translate(chunk, target);
    if (!Array.isArray(result) || result.length !== chunk.length) return null;
    for (let i = 0; i < chunk.length; i += 1) {
      const value = result[i];
      if (typeof value !== "string") return null;
      if (chunk[i].trim() && !value.trim()) return null;
    }
    translated.push(...result);
  }
  return translated;
}

export async function translateArticle(
  input: ArticleTranslationInput,
  options?: {
    env?: Record<string, string | undefined>;
    provider?: TranslationProvider;
    fetchImpl?: FetchLike;
    logger?: (message: string) => void;
  },
): Promise<ArticleTranslationResult> {
  const env = options?.env ?? process.env;
  const config = options?.provider ? null : resolveTranslationConfig(env);
  const provider = options?.provider ?? (config ? createTranslationProvider(config, options?.fetchImpl ?? fetch) : null);
  if (!provider) {
    return { status: "unconfigured", locales: {}, notice: UNCONFIGURED_NOTICE };
  }

  const source = flattenArticle(input);
  if (!source.some((text) => text.trim())) {
    return { status: "failed", locales: {}, notice: EMPTY_NOTICE };
  }

  const locales: Partial<Record<TargetLocale, TranslatedFields>> = {};
  const succeeded: TargetLocale[] = [];
  // Translate locales together so long Gemini jobs stay inside the function timeout.
  // allSettled keeps one failed language from cancelling the others.
  const settled = await Promise.allSettled(
    TARGET_LOCALES.map(async (locale) => {
      const translated = await translateStrings(provider, source, locale);
      const fields = translated ? applyTranslation(input, translated) : null;
      if (!fields) {
        report(options?.logger, `Translation for ${locale} did not match the source text.`);
        return null;
      }
      return { locale, fields };
    }),
  );

  for (const [index, result] of settled.entries()) {
    const locale = TARGET_LOCALES[index];
    if (result.status === "fulfilled" && result.value) {
      locales[result.value.locale] = result.value.fields;
      succeeded.push(result.value.locale);
      continue;
    }
    if (result.status === "rejected") {
      const message = result.reason instanceof Error ? result.reason.message : "unknown error";
      report(options?.logger, `Translation for ${locale} failed: ${message}`);
    }
  }

  const status: ArticleTranslationResult["status"] =
    succeeded.length === TARGET_LOCALES.length ? "translated" : succeeded.length === 0 ? "failed" : "partial";
  return { status, locales, notice: translationNotice(status, succeeded) };
}

const EXCERPT_INSTRUCTION =
  "Write a crisp blog excerpt in one or two sentences. Return a JSON object {\"excerpt\":\"...\"}. Do not invent facts. Do not add a title or commentary.";

export function excerptNeedsGeneration(excerpt: string): boolean {
  const text = singleLine(excerpt);
  if (!text) return true;
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 8) return true;
  if (text.length > 280) return true;
  const sentences = text.match(/[.!?]+/g)?.length ?? 0;
  return sentences > 2;
}

export function firstSentences(text: string, maxSentences = 2, maxChars = 280): string {
  const normalized = singleLine(text);
  if (!normalized) return "";
  const parts = normalized.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) ?? [];
  let chosen = "";
  let count = 0;
  for (const part of parts) {
    if (count >= maxSentences) break;
    const next = `${chosen} ${part}`.trim();
    if (next.length > maxChars && chosen) break;
    chosen = next;
    count += 1;
  }
  if (chosen.length <= maxChars) return chosen.trim();
  const cut = chosen.slice(0, maxChars);
  const space = cut.lastIndexOf(" ");
  return (space > 40 ? cut.slice(0, space) : cut).replace(/[,:;]+$/, "").trim();
}

export function fallbackExcerpt(title: string, blocks: ArticleBlock[]): string {
  const paragraph = blocks.find((block) => block.type === "paragraph" && block.lines.some((line) => line.trim()));
  const source = paragraph && paragraph.type === "paragraph" ? paragraph.lines.join(" ") : title;
  return firstSentences(source) || firstSentences(title);
}

export function excerptNotice(source: ExcerptSource): string | undefined {
  if (source === "submitted") return undefined;
  if (source === "generated") {
    return "A short summary was prepared from the article because the submitted excerpt was missing, too short, or too long.";
  }
  return "A short summary was taken from the opening paragraph because the submitted excerpt was missing, too short, or too long.";
}

function articlePlain(blocks: ArticleBlock[]): string {
  const lines: string[] = [];
  for (const block of blocks) {
    if (block.type === "heading") lines.push(block.text);
    else if (block.type === "paragraph") lines.push(block.lines.join(" "));
    else lines.push(block.items.join("; "));
  }
  return lines.join("\n").slice(0, 8000);
}

function parseExcerptText(text: string): string {
  try {
    const parsed = JSON.parse(stripFence(text));
    if (parsed && typeof parsed === "object" && typeof (parsed as { excerpt?: unknown }).excerpt === "string") {
      return (parsed as { excerpt: string }).excerpt;
    }
  } catch {
    // A plain sentence is still usable.
  }
  return text;
}

function createSummaryGenerator(
  config: TranslationConfig | null,
  fetchImpl: FetchLike,
): SummaryGenerator | null {
  if (!config || config.provider === "deepl") return null;
  if (config.provider === "gemini") {
    return {
      async summarize(title, body) {
        const text = await geminiGenerate(config, fetchImpl, EXCERPT_INSTRUCTION, JSON.stringify({ title, body }));
        return parseExcerptText(text);
      },
    };
  }
  return {
    async summarize(title, body) {
      const response = await fetchTranslation(fetchImpl, `${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: config.model,
          temperature: 0,
          messages: [
            { role: "system", content: EXCERPT_INSTRUCTION },
            { role: "user", content: JSON.stringify({ title, body }) },
          ],
        }),
      });
      const payload = await readJson(response);
      const content = payload && typeof payload === "object"
        ? (payload as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message?.content
        : null;
      if (typeof content !== "string") throw new Error("Excerpt response was empty.");
      return parseExcerptText(content);
    },
  };
}

export async function generateExcerpt(
  input: ArticleTranslationInput,
  options?: {
    env?: Record<string, string | undefined>;
    fetchImpl?: FetchLike;
    generator?: SummaryGenerator | null;
    logger?: (message: string) => void;
  },
): Promise<{ excerpt: string; source: ExcerptSource }> {
  const submitted = singleLine(input.excerpt);
  if (!excerptNeedsGeneration(submitted)) return { excerpt: submitted, source: "submitted" };
  const fallback = fallbackExcerpt(input.title, input.blocks);
  if (options?.generator === null) return { excerpt: fallback, source: "fallback" };
  const env = options?.env ?? process.env;
  const generator = options?.generator
    ?? createSummaryGenerator(resolveTranslationConfig(env), options?.fetchImpl ?? fetch);
  if (!generator) return { excerpt: fallback, source: "fallback" };
  try {
    const raw = await generator.summarize(input.title, articlePlain(input.blocks));
    const excerpt = firstSentences(raw);
    if (!excerpt) return { excerpt: fallback, source: "fallback" };
    return { excerpt, source: "generated" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    report(options?.logger, `Excerpt generation failed: ${message}`);
    return { excerpt: fallback, source: "fallback" };
  }
}

export async function prepareTranslatedArticle(
  input: ArticleTranslationInput,
  options?: {
    env?: Record<string, string | undefined>;
    provider?: TranslationProvider;
    fetchImpl?: FetchLike;
    generator?: SummaryGenerator | null;
    logger?: (message: string) => void;
  },
): Promise<{ excerpt: string; excerptSource: ExcerptSource; translation: ArticleTranslationResult }> {
  const generated = await generateExcerpt(input, options);
  const translation = await translateArticle({ ...input, excerpt: generated.excerpt }, options);
  return { excerpt: generated.excerpt, excerptSource: generated.source, translation };
}
