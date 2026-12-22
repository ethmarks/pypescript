import { readFile } from "node:fs/promises";
// import { build, formats } from "documentation";

const path = "../src/preamble.js";

const raw = await readFile(path, "utf8");
const lines = raw.split("\n");

// man, I miss haskell pattern matching. well, if I have to use imperative
// programming anyways, I might as well lean into it. Imperatively walking the
// string line-by-line go brrrrrr

type Builtin = {
  name: string;
  jsdoc: string;
};

type State = "awaiting jsdoc" | "munching jsdoc" | "expecting const";

let builtins: Builtin[] = [];
let commentMem = [];
let state: State = "awaiting jsdoc";

while (lines.length > 0) {
  const line = lines.shift();

  if (state === "awaiting jsdoc") {
    if (line.startsWith("/**")) state = "munching jsdoc";
  }

  if (state === "munching jsdoc") {
    if (line.slice(1, 2) === "*") {
      commentMem.push(line);
      if (line.endsWith("*/")) state = "expecting const";
    } else {
      commentMem = [];
      state = "awaiting jsdoc";
    }
  } else if (state === "expecting const") {
    if (
      line.startsWith("export const ") &&
      !line.startsWith("export const __")
    ) {
      const chars = line.split("");
      let name = [];
      for (let i = "export const ".length; chars[i] !== " "; i++) {
        name.push(chars[i]);
      }
      builtins.push({ jsdoc: commentMem.join("\n"), name: name.join("") });
      commentMem = [];
      state = "awaiting jsdoc";
    } else {
      commentMem = [];
      state = "awaiting jsdoc";
    }
  }
}

function transformBuiltin(builtin: Builtin): string {
  const { jsdoc, name } = builtin;
  return `<h3>${name}</h2>\n\n <pre><code>${jsdoc}</code></pre>`;
}

export const content = builtins.map(transformBuiltin).join("");
