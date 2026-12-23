import { readFile } from "node:fs/promises";
// import { build, formats } from "documentation";

const path = "../src/preamble.js";

const raw = await readFile(path, "utf8");
const lines = raw.split("\n");

// man, I miss haskell pattern matching. well, if I have to use imperative
// programming anyways, I might as well lean into it. Imperatively walking the
// string line-by-line go brrrrrr

type Comment = {
  name: string;
  jsdoc: string;
};

let comments: Comment[] = [];
let commentMem = [];
let state1: "awaiting jsdoc" | "munching jsdoc" | "expecting const" =
  "awaiting jsdoc";

while (lines.length > 0) {
  const line = lines.shift();

  if (state1 === "awaiting jsdoc") {
    if (line.startsWith("/**")) state1 = "munching jsdoc";
  }

  if (state1 === "munching jsdoc") {
    if (line.slice(1, 2) === "*") {
      commentMem.push(line);
      if (line.endsWith("*/")) state1 = "expecting const";
    } else {
      commentMem = [];
      state1 = "awaiting jsdoc";
    }
  } else if (state1 === "expecting const") {
    if (line.startsWith("export const ")) {
      const chars = line.split("");
      let name = [];
      for (let i = "export const ".length; chars[i] !== " "; i++) {
        name.push(chars[i]);
      }
      comments.push({ jsdoc: commentMem.join("\n"), name: name.join("") });
      commentMem = [];
      state1 = "awaiting jsdoc";
    } else {
      commentMem = [];
      state1 = "awaiting jsdoc";
    }
  }
}

type Builtin = {
  name: string;
  type?: string;
  category?: string;
  example?: string;
  description?: string;
};

function parseComment({ name, jsdoc }: Comment): Builtin {
  const fields = {};
  let chars = jsdoc.split("");
  let state2: "awaiting @" | "munching fieldname" | "munching field content" =
    "awaiting @";
  let fieldnameMem = [];
  let fieldcontnetMem = [];

  for (let i = 0; !(chars[i] === "*" && chars[i + 1] === "/"); i++) {
    if (state2 === "awaiting @") {
      if (chars[i] === "@") state2 = "munching fieldname";
    } else if (state2 === "munching fieldname") {
      if (chars[i] === " ") {
        state2 = "munching field content";
      } else {
        fieldnameMem.push(chars[i]);
      }
    } else if (state2 === "munching field content") {
      if (chars[i] === "@" || (chars[i + 1] === "*" && chars[i + 2] === "/")) {
        state2 = "munching fieldname";
        const name = fieldnameMem.join("").trim();
        const content = fieldcontnetMem.join("").trim();
        fields[name] = content;
        fieldnameMem = [];
        fieldcontnetMem = [];
      } else {
        fieldcontnetMem.push(chars[i]);
      }
    }
  }

  if (name.startsWith("_") && !name.startsWith("__")) name = name.slice(1);

  return {
    name,
    description: fields["description"],
    type: fields["type"],
    category: fields["category"] ?? "Misc",
    example: fields["example"],
  };
}

function printGroup([groupname, bs]: [string, Builtin[]]): string {
  return `## ${groupname}\n\n` + bs.map(printBuiltin).join("\n");
}

function printBuiltin(builtin: Builtin): string {
  let desc = builtin.description ?? "no description yet, sorry!";
  desc = desc.replaceAll("\n *", "\n");

  let type = builtin.type ?? "";
  if (type) {
    type = type
      .trim()
      .replaceAll("\n *", "")
      .replaceAll("(frame: Frame) => ", "");
    if (type.startsWith("{")) type = type.slice(1);
    if (type.endsWith("}")) type = type.slice(0, -1);
    type = "\`\`\`\n" + type + "\n\`\`\`";
  }

  let example = builtin.example ?? "";
  if (example) {
    if (example.startsWith("* ")) example = example.slice(2);
    example = example.replaceAll("\n * ", "\n").replaceAll("\n *\n", "\n\n");

    if (example.includes("```")) example = "\n" + example;
    example = "Example: " + example;
  }

  return `
  ### ${builtin.name}

  ${type}

  ${desc}

  ${example}
  `;
}

const builtins = comments
  .map(parseComment)
  .filter(({ name }) => !name.startsWith("__"));

const groups = Object.entries(
  Object.groupBy(builtins, (b) => b.category.trim().replaceAll("\n *", "")),
);

export const content = groups.map(printGroup).join("\n\n");
