import { Language, Parser, Query } from "web-tree-sitter";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

await Parser.init();

const pypescriptWasm = await readFile(
  fileURLToPath(import.meta.resolve("tree-sitter-pypescript/wasm")),
);
const pypescriptHighlights = await readFile(
  fileURLToPath(
    import.meta.resolve("tree-sitter-pypescript/queries/highlights.scm"),
  ),
  "utf8",
);
const typescriptWasm = await readFile(
  fileURLToPath(
    import.meta.resolve("tree-sitter-typescript/tree-sitter-typescript.wasm"),
  ),
);
const typescriptHighlights = await readFile(
  fileURLToPath(
    import.meta.resolve("tree-sitter-typescript/queries/highlights.scm"),
  ),
  "utf8",
);

const pypescriptLang = await Language.load(pypescriptWasm);
const pypescriptParser = new Parser();
pypescriptParser.setLanguage(pypescriptLang);
const pypescriptQuery = new Query(pypescriptLang, pypescriptHighlights);

const typescriptLang = await Language.load(typescriptWasm);
const typescriptParser = new Parser();
typescriptParser.setLanguage(typescriptLang);
const typescriptQuery = new Query(typescriptLang, typescriptHighlights);

// definitely not a comprehensive list but ill add to it if necessary
const capturenames = [
  //pypescript
  "comment", // comments
  "string", // strings
  "number", // nums
  "function.builtin", // idents
  "variable", // valves
  "keyword", // it and that
  "operator", // pypes and joints
  "punctuation.bracket", // parens
  "function", // tanks

  //typescript
  "type",
  "type.builtin",
  "variable.parameter",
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

  // these don't really make sense, but I want the types to be colorful
  type: "hljs-title",
  "type.builtin": "hljs-keyword",
  "variable.parameter": "hljs-literal",
};

function highlightCode(code: string, parser: Parser, query: Query): string {
  const tree = parser.parse(code);
  if (!tree) throw new Error(`error when parsing :( ${code}`);

  let html = "";
  let idx = 0;

  for (const { name, node } of query.captures(tree.rootNode)) {
    if (!capturenames.includes(name as any)) {
      console.warn(
        `${name} is not a recognized capture name, u probably need to update the list`,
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
        el.innerHTML = highlightCode(
          el.textContent ?? "",
          pypescriptParser,
          pypescriptQuery,
        );
      }

      for (const el of page.document?.querySelectorAll(
        "pre code.language-ts",
      ) ?? []) {
        el.innerHTML = highlightCode(
          el.textContent ?? "",
          typescriptParser,
          typescriptQuery,
        );
      }
    }
  });
};
