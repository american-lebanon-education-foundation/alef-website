import assert from "node:assert/strict";
import test from "node:test";
import { POLICY_ARTICLE } from "./articleSubmissionFixture";
import { parseArticleBlocks, type ArticleBlock } from "./articleSubmissionFormat";
import { blocksToPortableText, portableTextToArticleBlocks } from "./articlePortableText";

const SAMPLE: ArticleBlock[] = [
  { type: "heading", level: 1, text: "Title" },
  { type: "heading", level: 2, text: "Section" },
  { type: "heading", level: 3, text: "Detail" },
  { type: "paragraph", lines: ["Para one", "still one"] },
  { type: "list", ordered: false, items: ["alpha", " "] },
  { type: "list", ordered: true, items: ["first", "second"] },
];

test("converts headings, paragraphs, and lists into portable text", () => {
  const blocks = blocksToPortableText(SAMPLE);
  assert.deepEqual(
    blocks.map((block) => block.style),
    ["h2", "h2", "h3", "normal", "normal", "normal", "normal"],
  );
  assert.equal(blocks[0]?.children[0]?.text, "Title");
  assert.equal(blocks[2]?.style, "h3");
  assert.equal(blocks[3]?.children[0]?.text, "Para one still one");
  assert.equal(blocks[4]?.listItem, "bullet");
  assert.equal(blocks[4]?.level, 1);
  assert.equal(blocks[4]?.children[0]?.text, "alpha");
  assert.equal(blocks[5]?.listItem, "number");
  assert.equal(blocks[6]?.listItem, "number");
  assert.equal(blocks[6]?.children[0]?.text, "second");
  for (const block of blocks) {
    assert.equal(block._type, "block");
    assert.deepEqual(block.markDefs, []);
    assert.equal(block.children[0]?._type, "span");
    assert.deepEqual(block.children[0]?.marks, []);
  }
});

test("assigns deterministic unique keys", () => {
  const first = blocksToPortableText(SAMPLE);
  const second = blocksToPortableText(SAMPLE);
  assert.deepEqual(first, second);
  const keys = first.flatMap((block) => [block._key, ...block.children.map((child) => child._key)]);
  assert.equal(new Set(keys).size, keys.length);
  for (const key of keys) assert.match(key, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(
    first.map((block) => block._key),
    ["b0", "b1", "b2", "b3", "b4", "b5", "b6"],
  );
  assert.deepEqual(
    first.map((block) => block.children[0]?._key),
    ["s0", "s1", "s2", "s3", "s4", "s5", "s6"],
  );
});

test("converts the pasted policy article without collapsing sections", () => {
  const blocks = blocksToPortableText(parseArticleBlocks(POLICY_ARTICLE));
  const labels = blocks.map((block) =>
    block.listItem ? `${block.listItem}:${block.children[0]?.text}` : `${block.style}:${block.children[0]?.text}`,
  );
  assert.deepEqual(labels, [
    "h2:LEBANON RECOVERY AGENDA",
    "normal:The country is navigating a long financial crisis. Households have absorbed the first shock.",
    "normal:Public services have thinned, and the next budget will show whether reform is real.",
    "h2:BANKING REFORM",
    "normal:Depositors still cannot reach most of their savings.",
    "normal:A credible plan has to name who bears the losses.",
    "h3:What Comes Next",
    "normal:Civic groups want a public timetable. The next budget is the first test.",
    "normal:Three steps follow:",
    "bullet:Publish the loss sharing plan",
    "bullet:Restore a minimum supply of electricity",
    "bullet:Report progress every quarter",
    "h2:ENERGY AND WATER",
    "number:Restore a minimum number of supply hours.",
    "number:Publish the cost of generation.",
    "number:Fund repairs for the water network.",
  ]);
  assert.equal(blocks.some((block) => block.style === "h2"), true);
  assert.equal(blocks.some((block) => block.style === "h3"), true);
  assert.equal(blocks.some((block) => block.listItem === "bullet"), true);
  assert.equal(blocks.some((block) => block.listItem === "number"), true);
});

test("round trips portable text back into article blocks", () => {
  const source: ArticleBlock[] = [
    { type: "heading", level: 2, text: "BANKING REFORM" },
    { type: "paragraph", lines: ["Depositors still cannot reach their savings."] },
    { type: "list", ordered: false, items: ["Name the losses", "Report progress"] },
    { type: "heading", level: 3, text: "What Comes Next" },
    { type: "list", ordered: true, items: ["Restore supply."] },
  ];
  assert.deepEqual(portableTextToArticleBlocks(blocksToPortableText(source)), source);
});

test("returns no blocks for empty input", () => {
  assert.deepEqual(blocksToPortableText([]), []);
  assert.deepEqual(
    blocksToPortableText([{ type: "paragraph", lines: ["  "] }, { type: "heading", level: 2, text: " " }]),
    [],
  );
});
