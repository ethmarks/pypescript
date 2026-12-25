import { Language, Parser, Query } from "web-tree-sitter";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

await Parser.init();

const wasmPath = fileURLToPath(
  import.meta.resolve("tree-sitter-pypescript/wasm"),
);
const queryPath = fileURLToPath(
  import.meta.resolve("tree-sitter-pypescript/queries/highlights.scm"),
);

const wasm = await readFile(wasmPath);
const lang = await Language.load(wasm);
const parser = new Parser();
parser.setLanguage(lang);

const highlights = await readFile(queryPath, "utf8");
const query = new Query(lang, highlights);

// definitely not a comprehensive list but ill add to it if necessary
const capturenames = [
  "comment", // comments
  "string", // strings
  "number", // nums
  "function.builtin", // idents
  "variable", // valves
  "keyword", // it and that
  "operator", // pypes and joints
  "punctuation.bracket", // parens
  "function", // tanks
] as const satisfies string[];

const hljsMap: Record<(typeof capturenames)[number], string> = {
  comment: "hljs-comment",
  string: "hljs-string",
  number: "hljs-literal", // hljs-number is same color as hljs-variable
  "function.builtin": "hljs-built_in",
  variable: "hljs-variable",
  keyword: "hljs-keyword",
  operator: "hljs-operator",
  "punctuation.bracket": "hljs-punctuation",
  function: "hljs-title",
};

function highlightCode(code: string): string {
  const tree = parser.parse(code);
  if (!tree) throw new Error(`error when parsing :( ${code}`);

  let html = "";
  let idx = 0;

  for (const { name, node } of query.captures(tree.rootNode)) {
    if (!capturenames.includes(name as any)) {
      console.warn(
        `${name} is not a recognized capture list, u probably need to update the list`,
      );
    }
    const classname = hljsMap[name] ?? "unknown";
    html +=
      code.slice(idx, node.startIndex) +
      `<span class="${classname}">${code.slice(node.startIndex, node.endIndex)}</span>`;
    idx = node.endIndex;
  }

  tree.delete();
  return html + code.slice(idx);
}

export default () => (site: Lume.Site) => {
  site.process([".html"], (pages) => {
    for (const page of pages) {
      for (const el of page.document?.querySelectorAll(
        "pre code.language-pype",
      ) ?? []) {
        el.innerHTML = highlightCode(el.textContent ?? "");
      }
    }
  });
};
