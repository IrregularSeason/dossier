#!/usr/bin/env node
/**
 * 中文字体子集化。
 *
 * 为什么要做：Noto Serif SC 全量（变量字体）25 MB，直接自托管等于把首屏拖死。
 * 这一页实际只用到几百个字形，子集化后约 145 KB —— 字体是这套设计的骨架，
 * 但骨架不该有 25 MB。
 *
 * 做法：
 *   1. 扫描 src/ 下所有 .astro / .md / .ts，收集真正会出现在页面上的字符；
 *   2. 补上 ASCII 可打印字符与常用中文标点（防止漏字时整段掉字体）；
 *   3. 用 harfbuzz（subset-font）裁成一个 woff2，写到 public/fonts/。
 *
 * 运行：npm run fonts
 * 源字体：fonts/src/NotoSerifSC-VF.ttf（不入库，见 README）
 * 找不到源字体时不会报错 —— 页面会回落到系统宋体。
 */
import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const FONT_SRC = join(ROOT, 'fonts/src/NotoSerifSC-VF.ttf');
const OUT_DIR = join(ROOT, 'public/fonts');
const OUT = join(OUT_DIR, 'noto-serif-sc.woff2');

const EXT = new Set(['.astro', '.md', '.ts', '.mjs', '.html']);
const EXTRA = '　、。，．《》〈〉「」『』【】（）〔〕［］—…·～％＋－×÷≥≤≠→←↑↓①②③†※‰°′″“”‘’';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (EXT.has(extname(e.name))) out.push(p);
  }
  return out;
}

/** 去掉标签、注释、脚本，只留会渲染出来的字。去多了没关系，漏字才会掉字体。 */
const clean = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')          // 块注释：写代码时的中文注解不该进字体
    .replace(/^\s*\/\/.*$/gm, ' ')                // 行注释
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<\/?[a-zA-Z][^>]*>/g, ' ');

const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');

async function main() {
  try {
    await stat(FONT_SRC);
  } catch {
    console.warn(`! 缺少源字体：${FONT_SRC}`);
    console.warn('  跳过子集化，页面将回落到系统宋体。下载方式见 README。');
    return;
  }

  const files = await walk(SRC);
  let corpus = '';
  for (const f of files) corpus += clean(await readFile(f, 'utf8'));

  const chars = [...new Set((corpus + ascii + EXTRA).replace(/\s/g, ''))].join('');
  const src = await readFile(FONT_SRC);
  const out = await subsetFont(src, chars, {
    targetFormat: 'woff2',
    variationAxes: { wght: { min: 400, max: 700 } }, // 只保留 Regular→Bold，砍掉用不到的极细/极粗
  });

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT, out);

  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  console.log(`✓ 字体子集：${[...chars].length} 个字形  ${kb(src.length)} → ${kb(out.length)}`);
  console.log(`  ${OUT.replace(ROOT + '/', '')}`);
  console.log('  改了文案记得重新跑一次 npm run fonts（build 已包含这一步）。');
}

await main();
