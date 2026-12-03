import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 一份「档案」= 一页。
 * 加一份新档案 = 在 src/content/dossiers/ 里加一个 .md，不用碰布局。
 */
const dossiers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/dossiers' }),
  schema: z.object({
    no: z.string(),                       // 档案编号
    title: z.string(),                    // <title>
    description: z.string(),              // <meta description>
    created: z.string(),                  // 建档时间（人写的，不自动生成）
    updated: z.string(),                  // 最后校对时间（每次改内容手动改，这是设计的一部分）
    stamp: z.string().default('在档'),
    headline: z.string(),                 // 用 \n 分行，**粗体** 会渲染成 <em>
    heroNote: z.string().optional(),      // 首屏边栏旁注，删掉也不影响版式
    evidenceLabel: z.string().default('物证'),
    evidenceNote: z.string().optional(),
    evidence: z.array(z.object({
      no: z.string(),
      tag: z.string(),
      tone: z.enum(['accent', 'muted']).default('muted'),
      title: z.string(),
      body: z.string(),
      costLabel: z.string(),              // 代价 / 教训 / 进度
      cost: z.string(),
      fn: z.boolean().default(false),     // 是否挂脚注 †
      attachments: z.array(z.object({     // 附件：默认收着，点开才展开（原生 <details>）
        label: z.string(),
        body: z.string(),
      })).default([]),
    })),
    logLabel: z.string().default('时间线'),
    logNote: z.string().optional(),
    logTitle: z.string().default('最近 / Log'),
    timeline: z.array(z.object({
      date: z.string(),                   // datetime 属性，如 2026-11
      label: z.string(),                  // 显示，如 2026.11
      text: z.string(),
      state: z.enum(['now', 'dropped', 'plain']).default('plain'),
    })),
    contactNote: z.string().optional(),
    contact: z.object({
      line: z.string(),
      email: z.string(),
      fine: z.array(z.string()),
    }),
    footnote: z.string().optional(),
    colophon: z.array(z.string()),
  }),
});

export const collections = { dossiers };
