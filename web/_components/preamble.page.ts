import { readFile } from "node:fs/promises";
import { build, formats } from "documentation";

const path = "../src/preamble.js";

const raw = await readFile(path, "utf8");

let comments = await build([path]);
comments = comments.filter(({ name }) => !name.startsWith("__"));
const markdown = await formats.md(comments, {});

// console.log(comments);

// export default async () => markdown;
export const content = `<pre><code>${raw}</code></pre>`;
