export const FEATURED_IMAGE_CONTENT_ID = "featured-image";

export type ArticleBlock =
  | { type: "paragraph"; lines: string[] }
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "list"; ordered: boolean; items: string[] };

const HEADING_PATTERN = /^(#{1,6})[ \t]+(\S(?:.*\S)?|\S)$/;
const BULLET_PATTERN = /^[-*•][ \t]+(\S.*)$/;
const ORDERED_PATTERN = /^(\d{1,3})[.)][ \t]+(\S.*)$/;
const SENTENCE_END = /[.!?]["')\]]*$/;

export function normalizeNewlines(value: string): string {
  return value.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

export function singleLine(value: string): string {
  return normalizeNewlines(value).replace(/\n+/g, " ").trim();
}

function cleanLine(line: string): string {
  return line.replace(/^[ \t]+|[ \t]+$/g, "");
}

function endsSentence(line: string): boolean {
  return SENTENCE_END.test(line);
}

function isStructuralLine(line: string): boolean {
  return HEADING_PATTERN.test(line) || BULLET_PATTERN.test(line) || ORDERED_PATTERN.test(line);
}

function headingLevel(marks: string): 1 | 2 | 3 {
  if (marks.length <= 1) return 1;
  if (marks.length === 2) return 2;
  return 3;
}

function parseLines(lines: string[], blocks: ArticleBlock[]) {
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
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

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index];
      if (
        HEADING_PATTERN.test(current) ||
        BULLET_PATTERN.test(current) ||
        ORDERED_PATTERN.test(current)
      ) {
        break;
      }
      paragraph.push(current);
      index += 1;
      const next = lines[index];
      if (next !== undefined && !isStructuralLine(next) && endsSentence(current) && /^\p{Lu}/u.test(next)) {
        break;
      }
    }
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", lines: paragraph });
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
  const normalized = normalizeNewlines(raw)
    .split("\n")
    .map((line) => (cleanLine(line).length === 0 ? "" : line))
    .join("\n")
    .trim();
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

export function buildArticleSubmissionText(input: {
  name: string;
  email: string;
  title: string;
  excerpt: string;
  content: string;
  showAuthorName: boolean;
  hasFeaturedImage: boolean;
}): string {
  const attribution = input.showAuthorName
    ? "Show name on website"
    : "Anonymous / Hide name";
  const lines = [
    "New Article Submission",
    "",
    `From: ${singleLine(input.name)} (${singleLine(input.email)})`,
    `Author Attribution: ${attribution}`,
    "",
    singleLine(input.title),
    "",
    "Excerpt:",
    normalizeNewlines(input.excerpt).trim(),
    "",
    "Content:",
    normalizeNewlines(input.content).trim(),
  ];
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
