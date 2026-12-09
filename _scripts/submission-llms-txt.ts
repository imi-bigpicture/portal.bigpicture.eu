// Post-render: writes the Submission manual extract index
// (datasets/submission/llms.txt) and names it first in the site's /llms.txt.
// The render fails when a page in the submission sidebar has no
// `agent-summary` front-matter key. See CONTRIBUTING.md.
import { parse } from "stdlib/yaml";

// deno-lint-ignore no-explicit-any
type Item = string | Record<string, any>;

const SIDEBAR_ID = "submit";
const EXTRACT = "datasets/submission/llms.txt";

// deno-lint-ignore no-explicit-any
const config = parse(Deno.readTextFileSync("_quarto.yml")) as any;
const outDir: string = config.project["output-dir"] ?? "_site";
const siteUrl: string = config.website["site-url"].replace(/\/$/, "");
const sidebar = config.website.sidebar.find((s: Item) =>
  typeof s === "object" && s.id === SIDEBAR_ID
);

function frontMatter(src: string): Record<string, unknown> {
  const m = Deno.readTextFileSync(src).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return ((m && parse(m[1])) ?? {}) as Record<string, unknown>;
}

const lines: string[] = [];
const missing: string[] = [];

function entry(src: string, label: string | undefined, indent: string) {
  const fm = frontMatter(src);
  const summary = String(fm["agent-summary"] ?? "").trim();
  if (!summary) missing.push(src);
  const url = `${siteUrl}/${src.replace(/\.qmd$/, ".llms.md")}`;
  lines.push(`${indent}- [${label ?? fm.title}](${url}): ${summary}`);
}

// Sidebar order. A path (top-level section) is an H2, its steps an H3; deeper
// sections nest as a list under their own page.
function walk(items: Item[], level: number, indent: string) {
  for (const item of items) {
    if (typeof item === "string") {
      entry(item, undefined, indent);
    } else if (item.section) {
      if (level < 2) {
        if (lines.at(-1) !== "") lines.push("");
        lines.push(`${"#".repeat(level + 2)} ${item.section}`, "");
      }
      if (item.href) entry(item.href, item.section, indent);
      const nest = level >= 2 || item.href ? indent + "  " : indent;
      walk(item.contents ?? [], level + 1, level < 2 ? indent : nest);
    } else {
      entry(item.file ?? item.href, item.text, indent);
    }
  }
}

lines.push(
  `# ${sidebar.title}`,
  "",
  "> How to submit a clinical dataset to BigPicture, on three paths from setup to upload, with FAQ and support.",
  "",
  "Each link is one page of the manual as Markdown, with the same content as the web page. Read the pages of one path in the order listed.",
  "",
  "## Start here",
  "",
);
walk(sidebar.contents, 0, "");

if (missing.length) {
  console.error(
    `These Submission manual pages have no agent-summary (see CONTRIBUTING.md):\n  ${missing.join("\n  ")}`,
  );
  Deno.exit(1);
}

Deno.mkdirSync(`${outDir}/datasets/submission`, { recursive: true });
Deno.writeTextFileSync(`${outDir}/${EXTRACT}`, lines.join("\n") + "\n");

// Site index: the extract first, then Quarto's list of the other pages.
// Rerunnable: an earlier extract section is dropped before it is added again.
const rootPath = `${outDir}/llms.txt`;
let root: string[] = [];
try {
  root = Deno.readTextFileSync(rootPath).split("\n");
} catch {
  Deno.exit(0); // llms-txt is off: Quarto wrote no site index
}
const heading = `## ${sidebar.title}`;
const start = root.indexOf(heading);
if (start >= 0) root.splice(start, root.indexOf("## Pages") - start);
root = root.filter((l) => !l.includes(`${siteUrl}/datasets/submission/`));
const pages = root.indexOf("## Pages");
root.splice(pages < 0 ? root.length : pages, 0,
  heading,
  "",
  `- [Submission manual extract](${siteUrl}/${EXTRACT}): Read first for any question about setting up, running or troubleshooting a submission to BigPicture. Index of the manual, one Markdown file per page.`,
  "",
);
Deno.writeTextFileSync(rootPath, root.join("\n"));
