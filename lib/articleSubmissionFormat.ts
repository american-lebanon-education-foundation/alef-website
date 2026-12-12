export const FEATURED_IMAGE_CONTENT_ID = "featured-image";

export type ArticleBlock =
  | { type: "paragraph"; lines: string[] }
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "list"; ordered: boolean; items: string[] };

const HEADING_PATTERN = /^(#{1,6})[ \t]+(\S(?:.*\S)?|\S)$/;
const BULLET_PATTERN = /^[-*•][ \t]+(\S.*)$/;
const ORDERED_PATTERN = /^(\d{1,3})[.)][ \t]+(\S.*)$/;
const SENTENCE_END = /[.!?]["')\]]*$/;

const SMALL_WORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "and",
  "or",
  "in",
  "on",
  "to",
  "for",
  "vs",
  "with",
  "from",
  "by",
  "at",
  "as",
  "but",
  "nor",
  "per",
  "via",
]);

export function normalizeNewlines(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
}

export function singleLine(value: string): string {
  return normalizeNewlines(value).replace(/\n+/g, " ").trim();
}

function cleanLine(line: string): string {
  return line.replace(/^[ \t]+|[ \t]+$/g, "");
}

function headingLevel(marks: string): 1 | 2 | 3 {
  if (marks.length <= 1) return 1;
  if (marks.length === 2) return 2;
  return 3;
}

function wordStem(word: string): string {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

function isCapitalizedWord(word: string): boolean {
  const stem = wordStem(word);
  if (!stem) return false;
  const first = stem[0];
  return first.toUpperCase() === first && first.toLowerCase() !== first;
}

function isAllCapsHeading(line: string): boolean {
  const upper = line.match(/\p{Lu}/gu)?.length ?? 0;
  const lower = line.match(/\p{Ll}/gu)?.length ?? 0;
  return lower === 0 && upper >= 4;
}

function isTitleCaseHeading(line: string): boolean {
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 8) return false;
  let significantCaps = 0;
  for (let i = 0; i < words.length; i += 1) {
    const stem = wordStem(words[i]);
    if (!stem) return false;
    if (/^\d+$/.test(stem)) continue;
    const capitalized = isCapitalizedWord(stem);
    const small = SMALL_WORDS.has(stem.toLowerCase());
    if ((i === 0 || i === words.length - 1) && !capitalized) return false;
    if (!small && !capitalized) return false;
    if (capitalized && !small) significantCaps += 1;
  }
  return significantCaps >= 1;
}

// Word paste often puts a heading on its own line with a single break, not a blank line.
function looksLikePlainHeading(line: string): boolean {
  if (line.length < 2 || line.length > 80) return false;
  if (/[.!?]/.test(line)) return false;
  if (/[,:;]$/.test(line)) return false;
  if (line.split(/\s+/).filter(Boolean).length > 12) return false;
  return isAllCapsHeading(line) || isTitleCaseHeading(line);
}

function endsSentence(line: string): boolean {
  return SENTENCE_END.test(line);
}

function isListOrMarkdown(line: string): boolean {
  return HEADING_PATTERN.test(line) || BULLET_PATTERN.test(line) || ORDERED_PATTERN.test(line);
}

function isBoundaryLine(line: string | undefined): boolean {
  if (line === undefined) return true;
  if (endsSentence(line)) return true;
  if (isListOrMarkdown(line)) return true;
  return looksLikePlainHeading(line);
}

function isPlainHeading(line: string, previous: string | undefined, next: string | undefined): boolean {
  if (!looksLikePlainHeading(line)) return false;
  if (isAllCapsHeading(line)) return true;
  if (!isBoundaryLine(previous)) return false;
  // A title case line followed by a lowercase continuation is a wrapped phrase.
  if (next !== undefined && /^\p{Ll}/u.test(next)) return false;
  return true;
}

function parseLines(lines: string[], blocks: ArticleBlock[]) {
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const previous = index > 0 ? lines[index - 1] : undefined;
    const next = index + 1 < lines.length ? lines[index + 1] : undefined;

    const heading = HEADING_PATTERN.exec(line);
    if (heading) {
      blocks.push({
        type: "heading",
        level: headingLevel(heading[1]),
        text: heading[2],
      });
      index += 1;
      continue;
    }

    const bullet = BULLET_PATTERN.exec(line);
    const ordered = ORDERED_PATTERN.exec(line);
    if (bullet || ordered) {
      const asOrdered = Boolean(ordered) && !bullet;
      const items: string[] = [];
      while (index < lines.length) {
        const current = lines[index];
        const currentBullet = BULLET_PATTERN.exec(current);
        const currentOrdered = ORDERED_PATTERN.exec(current);
        if (asOrdered) {
          if (!currentOrdered || currentBullet) break;
          items.push(currentOrdered[2]);
        } else if (currentBullet) {
          items.push(currentBullet[1]);
        } else {
          break;
        }
        index += 1;
      }
      blocks.push({ type: "list", ordered: asOrdered, items });
      continue;
    }

    if (isPlainHeading(line, previous, next)) {
      blocks.push({
        type: "heading",
        level: isAllCapsHeading(line) ? 2 : 3,
        text: line,
      });
      index += 1;
      continue;
    }

    const paragraph: string[] = [];
    const start = index;
    while (index < lines.length) {
      const current = lines[index];
      const currentPrevious = index > 0 ? lines[index - 1] : undefined;
      const currentNext = index + 1 < lines.length ? lines[index + 1] : undefined;
      if (
        index !== start &&
        (isListOrMarkdown(current) || isPlainHeading(current, currentPrevious, currentNext))
      ) {
        break;
      }
      paragraph.push(current);
      index += 1;
      if (currentNext === undefined) break;
      const afterNext = index + 1 < lines.length ? lines[index + 1] : undefined;
      if (isListOrMarkdown(currentNext) || isPlainHeading(currentNext, current, afterNext)) {
        break;
      }
      if (endsSentence(current) && /^\p{Lu}/u.test(currentNext)) {
        break;
      }
    }
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", lines: paragraph });
    } else {
      index += 1;
    }
  }
}

function mergeAdjacentLists(blocks: ArticleBlock[]): ArticleBlock[] {
  const merged: ArticleBlock[] = [];
  for (const block of blocks) {
    const previous = merged[merged.length - 1];
    if (
      block.type === "list" &&
      previous?.type === "list" &&
      previous.ordered === block.ordered
    ) {
      previous.items.push(...block.items);
      continue;
    }
    merged.push(block);
  }
  return merged;
}

export function parseArticleBlocks(raw: string): ArticleBlock[] {
  const normalized = normalizeNewlines(raw).trim();
  if (!normalized) return [];

  const blocks: ArticleBlock[] = [];
  const chunks = normalized.split(/\n{2,}/);
  for (const chunk of chunks) {
    const lines = chunk
      .split("\n")
      .map(cleanLine)
      .filter((line) => line.length > 0);
    if (lines.length === 0) continue;
    parseLines(lines, blocks);
  }
  return mergeAdjacentLists(blocks);
}

function blocksToPlainText(blocks: ArticleBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === "heading") return block.text;
      if (block.type === "paragraph") return block.lines.join("\n");
      return block.items
        .map((item, index) => (block.ordered ? `${index + 1}. ${item}` : `- ${item}`))
        .join("\n");
    })
    .join("\n\n");
}

export function buildArticleSubmissionText(input: {
  name: string;
  email: string;
  title: string;
  excerpt: string;
  content: string;
  showAuthorName: boolean;
  hasFeaturedImage: boolean;
  translationNotice?: string;
  excerptNotice?: string;
  draftNotice?: string;
  draftPreviewLinks?: { label: string; url: string }[];
  reviewNote?: string;
  previewUrl?: string;
  approveUrl?: string;
  rejectUrl?: string;
}): string {
  const attribution = input.showAuthorName
    ? "Show name on website"
    : "Anonymous / Hide name";
  const lines = [
    "New Article Submission",
    "",
    `From: ${singleLine(input.name)} (${singleLine(input.email)})`,
    `Author Attribution: ${attribution}`,
  ];
  if (input.translationNotice) {
    lines.push("", "Translation:", input.translationNotice);
  }
  if (input.excerptNotice) {
    lines.push("", input.excerptNotice);
  }
  if (input.draftNotice) {
    lines.push("", input.draftNotice);
  }
  if (input.reviewNote) {
    lines.push("", input.reviewNote);
  }
  if (input.previewUrl) {
    lines.push("", `Preview Draft: ${singleLine(input.previewUrl)}`);
  }
  if (input.approveUrl) {
    lines.push(`Approve and Publish: ${singleLine(input.approveUrl)}`);
  }
  if (input.rejectUrl) {
    lines.push(`Reject Submission: ${singleLine(input.rejectUrl)}`);
  }
  if (input.draftPreviewLinks && input.draftPreviewLinks.length > 0) {
    lines.push("", "Open the unpublished draft:");
    for (const link of input.draftPreviewLinks) {
      lines.push(`${singleLine(link.label)}: ${singleLine(link.url)}`);
    }
  }
  lines.push(
    "",
    singleLine(input.title),
    "",
    "Excerpt:",
    blocksToPlainText(parseArticleBlocks(input.excerpt)),
    "",
    "Content:",
    blocksToPlainText(parseArticleBlocks(input.content)),
  );
  if (input.hasFeaturedImage) {
    lines.push("", "Featured image: included inline.");
  }
  return lines.join("\n");
}

export type SubmissionImageInput = {
  name: string;
  type: string;
  bytes: Buffer;
};

export type SubmissionImageAttachment = {
  filename: string;
  content: string;
  contentType: string;
  contentId?: string;
};

function extensionFor(contentType: string): string {
  switch (contentType) {
    case "image/png":
      return "png";
    case "image/gif":
      return "gif";
    case "image/webp":
      return "webp";
    case "image/svg+xml":
      return "svg";
    case "image/bmp":
      return "bmp";
    case "image/jpeg":
      return "jpg";
    default:
      return "bin";
  }
}

function contentTypeFromName(name: string): string | null {
  const lower = name.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".bmp")) return "image/bmp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

function resolveContentType(file: SubmissionImageInput): string {
  const declared = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  if (declared.startsWith("image/")) return declared;
  return contentTypeFromName(file.name) ?? (declared || "application/octet-stream");
}

function safeImageFilename(name: string, contentType: string): string {
  const base = name.split(/[/\\]/).pop() ?? "";
  const cleaned = base.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+|[.-]+$/g, "");
  if (cleaned && /\.[A-Za-z0-9]{1,8}$/.test(cleaned) && cleaned.length <= 120) {
    return cleaned;
  }
  return `featured-image.${extensionFor(contentType)}`;
}

export function buildSubmissionImageAttachment(
  file: SubmissionImageInput,
): SubmissionImageAttachment | null {
  if (file.bytes.length === 0) return null;
  const contentType = resolveContentType(file);
  const inline = contentType.startsWith("image/");
  return {
    filename: safeImageFilename(file.name, contentType),
    content: file.bytes.toString("base64"),
    contentType,
    ...(inline ? { contentId: FEATURED_IMAGE_CONTENT_ID } : {}),
  };
}
