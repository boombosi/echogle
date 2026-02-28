import { spawn } from "node:child_process";
import { constants as fsConstants } from "node:fs";
import { access, copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const OUTPUT_JSON_NAME = "output.json";

type CliOptions = {
  dir: string;
  tempDirName: string;
};

type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

type WorkItem = {
  baseName: string;
  tarName: string;
  tarPath: string;
  outputPath: string;
  tempDir: string;
};

function printHelp(): void {
  console.log(
    [
      "Usage:",
      "  node --experimental-strip-types extract-audio.ts [--dir <path>] [--temp-dir <name>]",
      "  npx tsx extract-audio.ts [--dir <path>] [--temp-dir <name>]",
      "",
      "Options:",
      "  --dir <path>       Directory containing .tar files (default: current directory)",
      "  --temp-dir <name>  Temporary extraction directory name (default: .extract_tmp)",
      `  output file         ${OUTPUT_JSON_NAME} (created in --dir root, must not already exist)`,
      "  --help             Show this help message",
    ].join("\n"),
  );
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    dir: process.cwd(),
    tempDirName: ".extract_tmp",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }

    if (arg === "--dir") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("Missing value for --dir");
      }
      options.dir = path.resolve(value);
      i += 1;
      continue;
    }

    if (arg === "--temp-dir") {
      const value = argv[i + 1];
      if (!value) {
        throw new Error("Missing value for --temp-dir");
      }
      options.tempDirName = value;
      i += 1;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return options;
}

function isNumericName(name: string): boolean {
  return /^\d+$/.test(name);
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function runCommand(command: string, args: string[], cwd: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      shell: false,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });

    const stderrChunks: string[] = [];
    child.stderr.on("data", (chunk) => {
      stderrChunks.push(String(chunk));
    });

    const stdoutChunks: string[] = [];
    child.stdout.on("data", (chunk) => {
      stdoutChunks.push(String(chunk));
    });

    child.once("error", (error) => {
      reject(new Error(`failed to start ${command}: ${error.message}`));
    });

    child.once("close", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }

      const stderr = stderrChunks.join("").trim();
      const stdout = stdoutChunks.join("").trim();
      const reason = [
        `command failed: ${command} ${args.join(" ")}`,
        `exit code: ${code === null ? "null" : String(code)}`,
        signal ? `signal: ${signal}` : "",
        stderr ? `stderr: ${stderr}` : "",
        stdout ? `stdout: ${stdout}` : "",
      ]
        .filter(Boolean)
        .join("\n");
      reject(new Error(reason));
    });
  });
}

async function ensureTarAvailable(cwd: string): Promise<void> {
  try {
    await runCommand("tar", ["--version"], cwd);
  } catch (error) {
    throw new Error(`tar command is not available: ${(error as Error).message}`);
  }
}

async function discoverTarFiles(dir: string, tempDirName: string): Promise<WorkItem[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const items: WorkItem[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    if (path.extname(entry.name).toLowerCase() !== ".tar") {
      continue;
    }

    const baseName = path.basename(entry.name, ".tar");
    if (!isNumericName(baseName)) {
      console.warn(`[WARN] Skip non-numeric tar file: ${entry.name}`);
      continue;
    }

    const tarPath = path.join(dir, entry.name);
    items.push({
      baseName,
      tarName: entry.name,
      tarPath,
      outputPath: path.join(dir, `${baseName}.mp3`),
      tempDir: path.join(dir, tempDirName, baseName),
    });
  }

  items.sort((a, b) => {
    const numA = Number(a.baseName);
    const numB = Number(b.baseName);
    if (numA === numB) {
      return a.baseName.localeCompare(b.baseName);
    }
    return numA - numB;
  });

  return items;
}

async function preflightCheck(items: WorkItem[]): Promise<void> {
  if (items.length === 0) {
    console.log("[INFO] No numeric .tar files found, nothing to do.");
    return;
  }

  const existingOutputs: string[] = [];
  for (const item of items) {
    if (await pathExists(item.outputPath)) {
      existingOutputs.push(path.basename(item.outputPath));
    }
  }

  if (existingOutputs.length > 0) {
    throw new Error(
      `Output files already exist, aborting: ${existingOutputs.join(", ")}`,
    );
  }
}

async function findFilesByExtension(rootDir: string, extensionLower: string): Promise<string[]> {
  const result: string[] = [];

  async function walk(currentDir: string): Promise<void> {
    const entries = await readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }
      if (entry.isFile() && path.extname(entry.name).toLowerCase() === extensionLower) {
        result.push(fullPath);
      }
    }
  }

  await walk(rootDir);
  return result;
}

function asJsonArray(value: unknown, sourceName: string): JsonValue[] {
  if (!Array.isArray(value)) {
    throw new Error(`${sourceName} is valid JSON but not a JSON array`);
  }
  return value as JsonValue[];
}

async function readTitlesArray(titlesPath: string): Promise<JsonValue[]> {
  const raw = await readFile(titlesPath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`${path.basename(titlesPath)} is not valid JSON: ${(error as Error).message}`);
  }
  return asJsonArray(parsed, path.basename(titlesPath));
}

async function extractOne(item: WorkItem, baseDir: string): Promise<JsonValue[]> {
  await mkdir(item.tempDir, { recursive: true });
  await runCommand("tar", ["-xf", item.tarPath, "-C", item.tempDir], baseDir);

  const mp3Files = await findFilesByExtension(item.tempDir, ".mp3");
  if (mp3Files.length === 0) {
    throw new Error(`${item.tarName} contains no mp3 files`);
  }
  if (mp3Files.length > 1) {
    throw new Error(
      `${item.tarName} contains multiple mp3 files (${mp3Files.length}), aborting to avoid ambiguity`,
    );
  }

  await copyFile(mp3Files[0], item.outputPath, fsConstants.COPYFILE_EXCL);
  console.log(`[OK] ${item.tarName} -> ${path.basename(item.outputPath)}`);

  const titlesFiles = await findFilesByExtension(item.tempDir, ".titles");
  if (titlesFiles.length === 0) {
    throw new Error(`${item.tarName} contains no .titles files`);
  }
  if (titlesFiles.length > 1) {
    throw new Error(
      `${item.tarName} contains multiple .titles files (${titlesFiles.length}), aborting to avoid ambiguity`,
    );
  }

  const titlesArray = await readTitlesArray(titlesFiles[0]);
  console.log(`[OK] ${item.tarName} titles -> +${titlesArray.length}`);
  return titlesArray;
}

async function run(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));

  const items = await discoverTarFiles(options.dir, options.tempDirName);
  await preflightCheck(items);

  if (items.length === 0) {
    return;
  }

  const outputJsonPath = path.join(options.dir, OUTPUT_JSON_NAME);
  if (await pathExists(outputJsonPath)) {
    throw new Error(`${OUTPUT_JSON_NAME} already exists, aborting`);
  }

  await ensureTarAvailable(options.dir);

  const tempRootDir = path.join(options.dir, options.tempDirName);
  await mkdir(tempRootDir, { recursive: true });
  const mergedTitles: JsonValue[][] = [];

  for (const item of items) {
    const titlesArray = await extractOne(item, options.dir);
    mergedTitles.push(titlesArray);
  }

  await writeFile(outputJsonPath, `${JSON.stringify(mergedTitles, null, 2)}\n`, "utf8");
  const totalItems = mergedTitles.reduce((sum, group) => sum + group.length, 0);
  console.log(
    `[DONE] ${OUTPUT_JSON_NAME} written: ${outputJsonPath} (groups: ${mergedTitles.length}, total items: ${totalItems})`,
  );
  console.log(`[DONE] Extracted ${items.length}/${items.length} archives.`);
  console.log(`[INFO] Temporary files are kept at: ${tempRootDir}`);
}

run().catch((error) => {
  console.error(`[ERROR] ${(error as Error).message}`);
  process.exit(1);
});
