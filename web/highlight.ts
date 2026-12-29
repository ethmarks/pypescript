import { Language, Parser, Query } from "web-tree-sitter";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

await Parser.init();

type Highlighter = {
  prefix: string;
  parser: Parser;
  query: Query;
};

async function makeHighlighter(
  id: string,
  prefix: string,
): Promise<Highlighter> {
  const wasmPath = fileURLToPath(
    import.meta.resolve(`tree-sitter-${id}/tree-sitter-${id}.wasm`),
  );
  const queryPath = fileURLToPath(
    import.meta.resolve(`tree-sitter-${id}/queries/highlights.scm`),
  );

  const wasm = await readFile(wasmPath);
  const lang = await Language.load(wasm);
  const parser = new Parser();
  parser.setLanguage(lang);

  const highlights = await readFile(queryPath, "utf8");
  const query = new Query(lang, highlights);

  return { prefix, parser, query };
}

const highlighters = await Promise.all(
  [
    ["pypescript", "pype"],
    ["typescript", "ts"],
  ].map(([id, prefix]) => makeHighlighter(id, prefix)),
);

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

  // these don't really make sense semantically, but I want the type highlights
  // to be blue and colorful, and the semantic classes are brown and dull
  type: "hljs-title",
  "type.builtin": "hljs-keyword",
  "variable.parameter": "hljs-literal",
};

function highlightCode(
  code: string,
  parser: Parser,
  query: Query,

  /** to make the types be parsed as types rather than standalone typescript */
  wrap: boolean,
): string {
  const tree = parser.parse(wrap ? "type _ = " + code : code);
  const offset = wrap ? "type _ = ".length : 0;

  let html = "";
  let idx = 0;

  for (const { name, node } of query.captures(tree.rootNode)) {
    if (node.startIndex < offset) continue;

    const start = node.startIndex - offset;
    const end = node.endIndex - offset;

    if (!capturenames.includes(name as any)) {
      console.warn(
        `${name} is not a recognized capture name; u probably need to update the list`,
      );
    }
    const classname = hljsMap[name] ?? "unknown";
    html +=
      code.slice(idx, start) +
      `<span class="${classname}">${code.slice(start, end)}</span>`;
    idx = end;
  }

  tree.delete();
  return html + code.slice(idx);
}

export default () => (site: Lume.Site) => {
  site.process([".html"], (pages) => {
    // yummy triple-nested for loops
    for (const page of pages) {
      for (const { prefix, parser, query } of highlighters) {
        for (const el of page.document.querySelectorAll(
          `pre code.language-${prefix}`,
        ) ?? []) {
          el.innerHTML = highlightCode(
            el.textContent ?? "",
            parser,
            query,
            prefix == "ts",
          );

          // when I overwrite innerHTML, it destroys the copy button that
          // simple-wiki injects, but i kinda like that copy button, so I'm
          // redoing the steps here:
          // https://github.com/lumeland/theme-simple-wiki/blob/90c26773e0391eece0a8439d920f7cbca906b67b/mod.ts#L89-L91
          const pre = el.parentElement;
          pre?.classList.add("has-copy");
          const copyButton = page.document.createElement("copy-code-button");
          el.appendChild(copyButton);
        }
      }
    }
  });
};
