import { readFile } from "node:fs/promises";

const PATH = "../src/preamble.js";

const recognizedFields = [
  "name",
  "type",
  "category",
  "example",
  "alias",
  "description",
] as const satisfies string[];
type Field = (typeof recognizedFields)[number];

const mandatoryFields = [
  "name",
  "category",
  "description",
] as const satisfies Field[];
type MandatoryField = (typeof mandatoryFields)[number];

type Builtin = Partial<Record<Field, string>> & Record<MandatoryField, string>;

function parseComment(comment: string): Builtin | undefined {
  const lines = comment.split("* @");

  const last = lines.pop();
  const [lastField, rest = ""] = last.split("*/");
  lines.push(lastField);

  const matches = rest.match(/export const (\w+)/);
  if (matches === null) return undefined;
  let name = matches[1];

  if (name.startsWith("_") && !name.startsWith("__")) name = name.slice(1);

  const builtin: Builtin = lines
    .map((line) => {
      const match = line.match(/^(\S+)\s*([\s\S]*)$/);
      if (!match) return { field: "", content: "" };
      return { field: match[1], content: match[2].trimEnd() };
    })
    .reduce<Builtin>(
      (acc, { field, content }) => {
        if (recognizedFields.includes(field as any))
          return { ...acc, [field]: content };

        // discard the blank fields
        if (field === "\n" || field === "") return acc;

        // there's one typedef field in the preamble that I don't want to get
        // rid of, so I'm going to just special-case it.
        if (field === "typedef" && name === "__makeFrame") return acc;

        throw new Error(`unknown field: ${field}`);
      },
      { name, category: "Misc", description: "No description yet :(" },
    );

  // for (const importantField of ["type", "category", "description"]) {
  //   if (fields[importantField] === undefined) {
  //     console.warn(`${name} doesn't have a ${importantField}`);
  //   }
  // }

  return builtin;
}

function printGroup([groupname, bs]: [string, Builtin[]]): string {
  return `## ${groupname}\n\n` + bs.map(printBuiltin).join("\n");
}

export function parseExample(
  raw: string | undefined,
): [string, string, string[]] {
  if (!raw) return ["", "", []];

  let md = raw;

  md = md
    .replace(/^\* /, "")
    .replaceAll("\n * ", "\n")
    .replaceAll("\n *\n", "\n\n")
    .replaceAll(/{@link (\w+)}/g, "[`$1`](#$1)")
    .replaceAll(/{@returns (\w+)}/g, "$1");

  const returns = [...raw.matchAll(/{@returns (\w+)}/g)].map(([_, r]) => r);

  const programMatch = md.match(/```pype((.|\s)*)```/);
  const program = programMatch === null ? "" : programMatch[1];

  if (md.includes("```")) md = "\n" + md;

  md = "Example: " + md;

  return [md, program, returns];
}

function printBuiltin(builtin: Builtin): string {
  let desc = builtin.description ?? "no description yet, sorry!";
  desc = desc
    .replaceAll("\n *", "\n")
    .replaceAll(/{@link (\w+)}/g, "[`$1`](#$1)");

  let type = builtin.type ?? "";
  if (type) {
    type = type
      .trim()
      .replaceAll("\n *", "")
      .replaceAll("(frame: Frame) => ", "");
    if (type.startsWith("{")) type = type.slice(1);
    if (type.endsWith("}")) type = type.slice(0, -1);
    type = "\`\`\`ts\n" + type + "\n\`\`\`";
  }

  let alias = builtin.alias ?? "";
  if (alias) {
    alias = alias
      .trim()
      .replaceAll("\n *", "")
      .replaceAll(/{@link (\w+)}/g, "[`$1`](#$1)");
    alias = "Alias: " + alias;
  }

  const example = parseExample(builtin.example)[0];

  return `
  ### ${builtin.name}

  ${type}

  ${alias}

  ${desc}

  ${example}
  `;
}

const raw = await readFile(PATH, "utf8");

const comments = raw.split("/**");

export const builtins = comments
  .map(parseComment)
  .filter(Boolean)
  .filter(({ name }) => !name.startsWith("__"));

const groups = Object.entries(
  Object.groupBy(builtins, (b) => b.category.trim().replaceAll("\n *", "")),
);

export const content = groups.map(printGroup).join("\n\n");
