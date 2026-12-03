#!/usr/bin/env node
/**
 * 用本机 Chrome 把 dist/ 的页面打成 A4 PDF —— 网页与 PDF 同源，不会出现两套排版。
 * 运行：npm run build && npm run pdf
 * 自定义 Chrome 路径：CHROME=/path/to/chrome npm run pdf
 */
import { mkdir, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'dist/index.html');
const OUT_DIR = join(ROOT, 'out');
const OUT = join(OUT_DIR, 'dossier.pdf');

const CANDIDATES = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const chrome = (await Promise.all(
  CANDIDATES.map(async (p) => ((await stat(p).catch(() => null)) ? p : null))
)).find(Boolean);

if (!chrome) {
  console.error('找不到 Chrome，请用 CHROME=/path/to/chrome npm run pdf 指定。');
  process.exit(1);
}

await mkdir(OUT_DIR, { recursive: true });
await run(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${OUT}`,
  'file://' + SRC,
]);

console.log('✓ PDF:', OUT.replace(ROOT + '/', ''));
