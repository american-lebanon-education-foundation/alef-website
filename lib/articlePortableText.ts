import type { ArticleBlock } from "./articleSubmissionFormat";

export type PortableTextSpan = {
  _type: "span";
  _key: string;
  text: string;
  marks: string[];
};

export type PortableTextBlock = {
  _type: "block";
  _key: string;
  style: "normal" | "h2" | "h3";
  markDefs: Record<string, never>[];
  children: PortableTextSpan[];
  listItem?: "bullet" | "number";
  level?: number;
};

function headingStyle(level: 1 | 2 | 3): "h2" | "h3" {
  // The blog title is stored on the document, so body headings start at h2.
  return level >= 3 ? "h3" : "h2";
}

function textBlock(
  index: number,
  style: PortableTextBlock["style"],
  text: string,
  list?: { listItem: "bullet" | "number"; level: number },
): PortableTextBlock {
  return {
    _type: "block",
    _key: `b${index}`,
    style,
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: `s${index}`,
        text,
        marks: [],
      },
    ],
    ...list,
  };
}

export function blocksToPortableText(blocks: ArticleBlock[]): PortableTextBlock[] {
  const output: PortableTextBlock[] = [];

  for (const block of blocks) {
    if (block.type === "heading") {
      const text = block.text.trim();
      if (!text) continue;
      output.push(textBlock(output.length, headingStyle(block.level), text));
      continue;
    }

    if (block.type === "paragraph") {
      const text = block.lines.map((line) => line.trim()).filter(Boolean).join(" ");
      if (!text) continue;
      output.push(textBlock(output.length, "normal", text));
      continue;
    }

    for (const item of block.items) {
      const text = item.trim();
      if (!text) continue;
      output.push(
        textBlock(output.length, "normal", text, {
          listItem: block.ordered ? "number" : "bullet",
          level: 1,
        }),
      );
    }
  }

  return output;
}

function spanText(children: unknown): string {
  if (!Array.isArray(children)) return "";
  return children
    .map((child) => {
      if (!child || typeof child !== "object") return "";
      return typeof (child as { text?: unknown }).text === "string" ? (child as { text: string }).text : "";
    })
    .join("")
    .trim();
}

export function portableTextToArticleBlocks(value: unknown): ArticleBlock[] {
  if (!Array.isArray(value)) return [];
  const blocks: ArticleBlock[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (record._type !== "block") continue;
    const text = spanText(record.children);
    if (!text) continue;
    if (record.listItem === "bullet" || record.listItem === "number") {
      const ordered = record.listItem === "number";
      const previous = blocks[blocks.length - 1];
      if (previous?.type === "list" && previous.ordered === ordered) {
        previous.items.push(text);
      } else {
        blocks.push({ type: "list", ordered, items: [text] });
      }
      continue;
    }
    if (record.style === "h1" || record.style === "h2" || record.style === "h3") {
      const level = record.style === "h3" ? 3 : record.style === "h1" ? 1 : 2;
      blocks.push({ type: "heading", level, text });
      continue;
    }
    blocks.push({ type: "paragraph", lines: [text] });
  }
  return blocks;
}
