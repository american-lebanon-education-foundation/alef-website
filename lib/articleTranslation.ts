import type { ArticleBlock } from "./articleSubmissionFormat";

export const TARGET_LOCALES = ["ar", "es", "fr"] as const;
export type TargetLocale = (typeof TARGET_LOCALES)[number];

const LOCALE_LANGUAGE: Record<TargetLocale, { name: string; deepl: string; label: string }> = {
  ar: { name: "Arabic", deepl: "AR", label: "Arabic (AR)" },
  es: { name: "Spanish", deepl: "ES", label: "Spanish (ES)" },
  fr: { name: "French", deepl: "FR", label: "French (FR)" },
};

const UNCONFIGURED_NOTICE =
  "Translation is not configured. This submission is English only.";
const FAILED_NOTICE =
  "Translation did not complete. This submission is English only, and no text was added for Arabic, Spanish, or French.";
const EMPTY_NOTICE =
  "There is no text to translate. Arabic, Spanish, and French were left empty.";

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

export type TranslationConfig = OpenAiTranslationConfig | DeepLTranslationConfig;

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

export function resolveTranslationConfig(env: Record<string, string | undefined>): TranslationConfig | null {
  const explicit = env.TRANSLATION_PROVIDER?.trim().toLowerCase() ?? "";
  const openaiKey = env.OPENAI_API_KEY?.trim() || env.TRANSLATION_API_KEY?.trim() || "";
  const deeplKey = env.DEEPL_API_KEY?.trim() || "";
  if (explicit === "deepl") return deeplKey ? deeplConfig(env, deeplKey) : null;
  if (explicit === "openai" || explicit === "openai-compatible") {
    return openaiKey ? openaiConfig(env, openaiKey) : null;
  }
  if (explicit) return null;
  if (openaiKey) return openaiConfig(env, openaiKey);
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

export function createOpenAiProvider(config: OpenAiTranslationConfig, fetchImpl: FetchLike = fetch): TranslationProvider {
  return {
    async translate(texts, target) {
      const response = await fetchImpl(`${config.baseUrl}/chat/completions`, {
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
        signal: AbortSignal.timeout(45000),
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
      const response = await fetchImpl(url, {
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
        signal: AbortSignal.timeout(45000),
      });
      const parsed = parseDeepLTranslations(await readJson(response), texts.length);
      if (!parsed) throw new Error("Translation response did not match the source text.");
      return parsed;
    },
  };
}

export function createTranslationProvider(config: TranslationConfig, fetchImpl: FetchLike = fetch): TranslationProvider {
  if (config.provider === "deepl") return createDeepLProvider(config, fetchImpl);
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
  for (const locale of TARGET_LOCALES) {
    try {
      const translated = await translateStrings(provider, source, locale);
      const fields = translated ? applyTranslation(input, translated) : null;
      if (!fields) {
        report(options?.logger, `Translation for ${locale} did not match the source text.`);
        continue;
      }
      locales[locale] = fields;
      succeeded.push(locale);
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      report(options?.logger, `Translation for ${locale} failed: ${message}`);
    }
  }

  const status: ArticleTranslationResult["status"] =
    succeeded.length === TARGET_LOCALES.length ? "translated" : succeeded.length === 0 ? "failed" : "partial";
  return { status, locales, notice: translationNotice(status, succeeded) };
}
