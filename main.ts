// One-Line Recipe for the Perfect Bowl of Ramen — make.fun entry,
// written to entry.txt.
//
// The brief asks for one sentence, 200 characters or fewer, that
// gives a complete ramen recipe someone could cook tonight. So
// the line has to carry the whole bowl in order: a quick aromatic
// broth, the seasoning that makes it taste like ramen rather than
// soup, noodles with a cooking time, and the toppings that finish
// it — including the jammy egg, timed to the half minute.
//
// The line is validated against the brief before anything is
// written, so a malformed entry can never ship: exactly one
// sentence, within the character cap, and naming every stage a
// cook needs tonight.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The recipe, in cooking order: simmer the broth, season it,
// cook the noodles in it, then crown the bowl. The 6½-minute egg
// is the detail that signals this was written by someone who has
// actually stood over the pot.
const LINE =
  "Simmer 1L chicken stock with ginger, garlic and shiitake for " +
  "20 minutes, season with soy, mirin and sesame oil, add ramen " +
  "for 2 minutes, then top with a 6½-minute egg, scallions, " +
  "nori and chili oil.";

const MAX_CHARS = 200;

// Every requirement from the brief as a named check, so a
// failure message says exactly which rule the line broke.
const RULES: ReadonlyArray<{ ok: (text: string) => boolean; why: string }> = [
  { ok: (t) => t.length > 0, why: "the line is empty" },
  { ok: (t) => t.length <= MAX_CHARS, why: `over ${MAX_CHARS} characters` },
  { ok: (t) => !/[\r\n]/.test(t), why: "must be one line" },
  { ok: (t) => t.trim() === t, why: "no surrounding whitespace" },
  {
    ok: (t) =>
      t.split(/[.!?]+/).filter((part) => part.trim().length > 0).length === 1,
    why: "exactly one sentence",
  },
  {
    ok: (t) => t.toLowerCase().includes("stock"),
    why: "a ramen recipe starts with broth",
  },
  {
    ok: (t) => t.toLowerCase().includes("ramen"),
    why: "must name the noodles",
  },
  {
    ok: (t) => t.toLowerCase().includes("egg"),
    why: "the bowl needs its egg",
  },
  {
    ok: (t) => /\d+\s*minutes/.test(t),
    why: "a cook tonight needs timings",
  },
  {
    ok: (t) => t.toLowerCase().includes("soy"),
    why: "unseasoned stock is soup, not ramen",
  },
];

function checkBrief(text: string): void {
  const broken = RULES.filter((rule) => !rule.ok(text)).map((rule) => rule.why);
  if (broken.length > 0) {
    throw new Error(`ramen-recipe-line entry rejected: ${broken.join("; ")}`);
  }
}

checkBrief(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE + "\n", "utf8");
console.log(`ramen-recipe-line: wrote entry.txt (${LINE.length} chars)`);
console.log(LINE);
