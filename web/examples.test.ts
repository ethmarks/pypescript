import { builtins, parseExample } from "./_components/preamble.page.ts";
import { exec, execFile } from "child_process";
import { promisify } from "util";
import { resolve } from "path";
import { runInNewContext } from "vm";

type Example = { name: string; program: string; returns: string[] };

const examples: Example[] = builtins
  .map((b) => {
    const [_, program, returns] = parseExample(b.example);
    return { name: b.name, program, returns };
  })
  .filter(({ program, returns }) => program !== "" && returns.length > 0);

// async makes it way easier to reason about stuff, so im using promisify
const execAsync = promisify(exec);
const execFileAsync = promisify(execFile);

const parentDir = resolve(process.cwd(), "..");
const buildRes = await execAsync("cabal build -O2 exe:pypescript", {
  cwd: parentDir,
});
// im going to remove this once I diagnose what the problem is in ci
console.log("build info:", buildRes.stdout, buildRes.stderr);
const binaryRes = await execAsync("cabal list-bin exe:pypescript", {
  cwd: parentDir,
});
if (binaryRes.stderr !== "") throw new Error("couldn't get the binary path");
const binary = binaryRes.stdout.trim();

async function transpile(ps: string): Promise<[boolean, string]> {
  const promise = execFileAsync(binary);

  promise.child.stdin?.on("error", () => {});

  promise.child.stdin?.write(ps);
  promise.child.stdin?.end();

  try {
    const { stdout, stderr } = await promise;
    if (stderr !== "") return [false, stderr];
    return [true, stdout];
  } catch (err: any) {
    return [false, err.stderr || err.message];
  }
}

function runProgram(js: string): string[] {
  const out = [];
  const customConsole = {
    log: (val: any) => {
      let str = JSON.stringify(val);
      if (str.startsWith('"')) str = str.slice(1);
      if (str.endsWith('"')) str = str.slice(0, -1);
      str = str.replaceAll('"', "'");
      if (Array.isArray(val)) str = str.replaceAll(",", ", ");

      out.push(str);
    },
  };

  runInNewContext(js, { console: customConsole });
  return out;
}

async function checkExample({
  name,
  program,
  returns,
}: Example): Promise<boolean> {
  const [transpileStatus, transpiled] = await transpile(program);
  if (transpileStatus === false) {
    console.error(`${name} could not transpile! ${transpiled}`);
    return false;
  }

  const out = runProgram(transpiled);

  const result = out.join("\n");
  const expected = returns.join("\n");

  if (result !== expected) {
    // formatting looks kinda terrible but its fine ig
    console.error(
      `${name} expected: \n\n${expected}\n\n but got: \n\n${result}\n\n`,
    );
    return false;
  }

  return true;
}

let passedCount = 0;
for (const example of examples) {
  const passed = await checkExample(example);
  if (passed) passedCount += 1;
}

if (passedCount === examples.length) {
  console.log("all examples passed! yay!");
  process.exit(0);
} else {
  console.error(
    `out of ${examples.length} examples, ${passedCount} passed and ${examples.length - passedCount} failed.`,
  );
  process.exit(1);
}
