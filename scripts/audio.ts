import { constants } from "node:fs";
import {
  access,
  mkdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { join, resolve } from "node:path";

const DEFAULT_API_KEY = "__REPLACE_ME__";
const API_KEY = process.env.MINIMAX_API_KEY?.trim() || DEFAULT_API_KEY;

const CREATE_BASE = "https://api.minimaxi.com";
const QUERY_BASE = "https://api.minimaxi.com";
const GROUP_ID = process.env.MINIMAX_GROUP_ID?.trim() || null;

const MODEL = "speech-2.8-hd";
const VOICE_ID = "English_magnetic_voiced_man";

const MAX_ATTEMPTS = 240;
const POLL_INTERVAL_MS = 1500;

type BaseResp = { status_code: number; status_msg: string };

type CreateTaskResp = {
  task_id: string | number;
  base_resp: BaseResp;
};

type QueryTaskResp = {
  task_id: number;
  status: string;
  file_id?: number;
  base_resp: BaseResp;
};

type RetrieveFileResp = {
  file: {
    file_id: number;
    filename: string;
    bytes: number;
    created_at: number;
    purpose: string;
    download_url: string;
  };
  base_resp: BaseResp;
};

type InputParagraph = { englishText: string };
type InputSection = { sectionTitle: string; paragraphs: InputParagraph[] };
type ArticleInput = { articleTitle: string; sections: InputSection[] };

type FlattenedParagraph = {
  globalIndex: number;
  sectionIndex: number;
  paragraphIndex: number;
  text: string;
};

type CliArgs = {
  inputPath: string;
  outDir: string;
};

type ParagraphErrorContext = {
  globalIndex: number;
  sectionIndex: number;
  paragraphIndex: number;
  taskId?: string;
};

class ParagraphProcessingError extends Error {
  readonly globalIndex: number;
  readonly sectionIndex: number;
  readonly paragraphIndex: number;
  readonly taskId?: string;
  readonly originalError: unknown;

  constructor(context: ParagraphErrorContext, originalError: unknown) {
    super("段落处理失败");
    this.name = "ParagraphProcessingError";
    this.globalIndex = context.globalIndex;
    this.sectionIndex = context.sectionIndex;
    this.paragraphIndex = context.paragraphIndex;
    this.taskId = context.taskId;
    this.originalError = originalError;
  }
}

function printUsage(): void {
  console.log("Usage: npx tsx audio.ts [--input <article.json>] [--out-dir <dir>]");
}

function parseCliArgs(argv: string[]): CliArgs {
  let inputPath = "input.json";
  let outDir = ".";

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--help" || arg === "-h") {
      printUsage();
      process.exit(0);
    }

    if (arg === "--input") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("参数 --input 缺少文件路径");
      }
      inputPath = value;
      i += 1;
      continue;
    }

    if (arg === "--out-dir") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("参数 --out-dir 缺少目录路径");
      }
      outDir = value;
      i += 1;
      continue;
    }

    throw new Error(`未知参数: ${arg}`);
  }

  return {
    inputPath: resolve(inputPath),
    outDir: resolve(outDir),
  };
}

function assertPlainObject(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${path} 必须是对象`);
  }
  return value as Record<string, unknown>;
}

function assertString(value: unknown, path: string): string {
  if (typeof value !== "string") {
    throw new Error(`${path} 必须是字符串`);
  }
  return value;
}

function assertArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`${path} 必须是数组`);
  }
  return value;
}

async function loadArticleInput(inputPath: string): Promise<ArticleInput> {
  const raw = await readFile(inputPath, "utf8");
  const normalizedRaw = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;

  let parsed: unknown;
  try {
    parsed = JSON.parse(normalizedRaw);
  } catch (error) {
    throw new Error(`输入 JSON 解析失败: ${toErrorMessage(error)}`);
  }

  const articleObj = assertPlainObject(parsed, "root");
  const articleTitle = assertString(articleObj.articleTitle, "articleTitle");
  const sectionsRaw = assertArray(articleObj.sections, "sections");

  const sections: InputSection[] = sectionsRaw.map((sectionRaw, sectionOffset) => {
    const sectionIndex = sectionOffset + 1;
    const sectionObj = assertPlainObject(sectionRaw, `sections[${sectionOffset}]`);
    const sectionTitle = assertString(
      sectionObj.sectionTitle,
      `sections[${sectionOffset}].sectionTitle`
    );
    const paragraphsRaw = assertArray(
      sectionObj.paragraphs,
      `sections[${sectionOffset}].paragraphs`
    );

    const paragraphs: InputParagraph[] = paragraphsRaw.map(
      (paragraphRaw, paragraphOffset) => {
        const paragraphObj = assertPlainObject(
          paragraphRaw,
          `sections[${sectionOffset}].paragraphs[${paragraphOffset}]`
        );
        const englishText = assertString(
          paragraphObj.englishText,
          `sections[${sectionOffset}].paragraphs[${paragraphOffset}].englishText`
        );
        return { englishText };
      }
    );

    if (paragraphs.length === 0) {
      throw new Error(`sections[${sectionOffset}].paragraphs 不能为空数组`);
    }

    return {
      sectionTitle,
      paragraphs,
    };
  });

  if (sections.length === 0) {
    throw new Error("sections 不能为空数组");
  }

  return {
    articleTitle,
    sections,
  };
}

function flattenParagraphs(article: ArticleInput): FlattenedParagraph[] {
  const flattened: FlattenedParagraph[] = [];
  let globalIndex = 1;

  for (let sectionOffset = 0; sectionOffset < article.sections.length; sectionOffset += 1) {
    const section = article.sections[sectionOffset];
    const sectionIndex = sectionOffset + 1;

    for (
      let paragraphOffset = 0;
      paragraphOffset < section.paragraphs.length;
      paragraphOffset += 1
    ) {
      const paragraph = section.paragraphs[paragraphOffset];
      const paragraphIndex = paragraphOffset + 1;
      const text = paragraph.englishText;

      if (text.trim().length === 0) {
        throw new ParagraphProcessingError(
          {
            globalIndex,
            sectionIndex,
            paragraphIndex,
          },
          new Error("englishText 为空")
        );
      }

      flattened.push({
        globalIndex,
        sectionIndex,
        paragraphIndex,
        text,
      });

      globalIndex += 1;
    }
  }

  if (flattened.length === 0) {
    throw new Error("未找到可合成段落");
  }

  return flattened;
}

function withGroupId(url: string): string {
  if (!GROUP_ID) return url;
  const u = new URL(url);
  u.searchParams.set("GroupId", GROUP_ID);
  return u.toString();
}

async function assertOk(resp: Response): Promise<void> {
  if (resp.ok) return;
  const text = await resp.text().catch(() => "");
  throw new Error(`HTTP ${resp.status} ${resp.statusText}\n${text}`);
}

function assertBizSuccess(baseResp: BaseResp | undefined, step: string): void {
  if (!baseResp || baseResp.status_code !== 0) {
    const code = baseResp?.status_code ?? -1;
    const msg = baseResp?.status_msg ?? "unknown";
    throw new Error(`${step}业务失败: status_code=${code}, status_msg=${msg}`);
  }
}

async function createAsyncTtsTask(text: string): Promise<{ taskId: string }> {
  const url = withGroupId(`${CREATE_BASE}/v1/t2a_async_v2`);

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      text,
      language_boost: "auto",
      voice_setting: {
        voice_id: VOICE_ID,
      },
    }),
  });

  await assertOk(resp);
  const data = (await resp.json()) as CreateTaskResp;
  assertBizSuccess(data.base_resp, "创建任务");

  return { taskId: String(data.task_id) };
}

async function queryTtsTask(taskId: string): Promise<QueryTaskResp> {
  const url = withGroupId(
    `${QUERY_BASE}/v1/query/t2a_async_query_v2?task_id=${encodeURIComponent(taskId)}`
  );

  const resp = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
  });

  await assertOk(resp);
  const data = (await resp.json()) as QueryTaskResp;
  assertBizSuccess(data.base_resp, "查询任务");

  return data;
}

async function retrieveFileDownloadUrl(
  fileId: number
): Promise<{ filename: string; downloadUrl: string }> {
  const url = withGroupId(
    `${CREATE_BASE}/v1/files/retrieve?file_id=${encodeURIComponent(String(fileId))}`
  );

  const resp = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
  });

  await assertOk(resp);
  const data = (await resp.json()) as RetrieveFileResp;
  assertBizSuccess(data.base_resp, "获取文件信息");

  return {
    filename: data.file.filename,
    downloadUrl: data.file.download_url,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function waitForFileId(taskId: string): Promise<number> {
  for (let i = 0; i < MAX_ATTEMPTS; i += 1) {
    const query = await queryTtsTask(taskId);
    const status = String(query.status).toLowerCase();

    if (status === "success" || status === "succeeded") {
      if (!query.file_id) {
        throw new Error(`任务成功但 file_id 缺失: taskId=${taskId}`);
      }
      return query.file_id;
    }

    if (status === "failed" || status === "expired") {
      throw new Error(`任务结束且失败: taskId=${taskId}, status=${query.status}`);
    }

    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error(`任务轮询超时: taskId=${taskId}`);
}

async function downloadToFile(downloadUrl: string, outputPath: string): Promise<void> {
  const resp = await fetch(downloadUrl, { method: "GET" });
  await assertOk(resp);

  const ab = await resp.arrayBuffer();
  await writeFile(outputPath, Buffer.from(ab));
}

async function ensureTargetNotExists(filePath: string): Promise<void> {
  try {
    await access(filePath, constants.F_OK);
    throw new Error(`目标文件已存在: ${filePath}`);
  } catch (error) {
    const maybeErr = error as NodeJS.ErrnoException;
    if (maybeErr.code === "ENOENT") {
      return;
    }
    throw error;
  }
}

async function processParagraph(paragraph: FlattenedParagraph, outDir: string): Promise<void> {
  const finalPath = join(outDir, `${paragraph.globalIndex}.tar`);
  const tempPath = `${finalPath}.part`;

  let taskId: string | undefined;

  try {
    await ensureTargetNotExists(finalPath);
    await rm(tempPath, { force: true }).catch(() => undefined);

    const task = await createAsyncTtsTask(paragraph.text);
    taskId = task.taskId;

    const fileId = await waitForFileId(taskId);
    const { downloadUrl } = await retrieveFileDownloadUrl(fileId);
    await downloadToFile(downloadUrl, tempPath);
    await rename(tempPath, finalPath);
  } catch (error) {
    await rm(tempPath, { force: true }).catch(() => undefined);
    throw new ParagraphProcessingError(
      {
        globalIndex: paragraph.globalIndex,
        sectionIndex: paragraph.sectionIndex,
        paragraphIndex: paragraph.paragraphIndex,
        taskId,
      },
      error
    );
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

function printError(error: unknown): void {
  if (error instanceof ParagraphProcessingError) {
    console.error(
      JSON.stringify(
        {
          error: error.message,
          globalIndex: error.globalIndex,
          sectionIndex: error.sectionIndex,
          paragraphIndex: error.paragraphIndex,
          taskId: error.taskId ?? null,
          detail: toErrorMessage(error.originalError),
        },
        null,
        2
      )
    );
    return;
  }

  console.error(
    JSON.stringify(
      {
        error: toErrorMessage(error),
      },
      null,
      2
    )
  );
}

async function run(): Promise<void> {
  if (!API_KEY || API_KEY === DEFAULT_API_KEY) {
    throw new Error(
      "缺少 API Key，请在 scripts/audio.ts 中替换 DEFAULT_API_KEY 或设置 MINIMAX_API_KEY"
    );
  }

  const cliArgs = parseCliArgs(process.argv.slice(2));
  await mkdir(cliArgs.outDir, { recursive: true });

  const article = await loadArticleInput(cliArgs.inputPath);
  const paragraphs = flattenParagraphs(article);

  for (const paragraph of paragraphs) {
    await processParagraph(paragraph, cliArgs.outDir);
    console.log(`段落${paragraph.globalIndex}执行成功`);
  }
}

run().catch((error) => {
  printError(error);
  process.exitCode = 1;
});
