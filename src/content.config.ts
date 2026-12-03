import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 一份「档案」= 一页（索引）。
 * 一份「卷宗」= 一条物证的详情页（材料）。
 */
const dossiers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/dossiers' }),
  schema: z.object({
    no: z.string(),                       // 档案编号
    title: z.string(),                    // <title>
    description: z.string(),
    created: z.string(),
    updated: z.string(),
    stamp: z.string().default('在档'),
    headline: z.string(),                 // 用 \n 分行，**粗体** 渲染成 <em>
    heroNote: z.string().optional(),
    evidenceLabel: z.string().default('物证'),
    evidenceNote: z.string().optional(),
    evidence: z.array(z.object({
      no: z.string(),
      slug: z.string().optional(),        // 有 slug 才链到 /evidence/<slug>/，没有就是死条目
      tag: z.string(),
      tone: z.enum(['accent', 'muted']).default('muted'),
      title: z.string(),
      body: z.string(),
      costLabel: z.string(),
      cost: z.string(),
      fn: z.boolean().default(false),
      attachments: z.array(z.object({
        label: z.string(),
        body: z.string(),
      })).default([]),
    })),
    logLabel: z.string().default('时间线'),
    logNote: z.string().optional(),
    logTitle: z.string().default('最近 / Log'),
    timeline: z.array(z.object({
      date: z.string(),
      label: z.string(),
      text: z.string(),
      state: z.enum(['now', 'dropped', 'plain']).default('plain'),
      href: z.string().optional(),        // 指向卷宗或外链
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

/**
 * 卷宗：一条物证的完整材料。列表页给结论，这里给过程。
 * 文件 id 就是 URL 段：src/content/evidence/inventory-system.md → /evidence/inventory-system/
 */
const evidence = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/evidence' }),
  schema: z.object({
    dossier: z.string(),                  // 隶属哪份档案，如 "037"
    no: z.string(),                       // 物证编号，如 "01"
    tag: z.string(),
    title: z.string(),
    subtitle: z.string().optional(),
    period: z.string(),                   // 2023.05 — 2024.03
    role: z.string(),
    summary: z.string(),
    facts: z.array(z.object({ k: z.string(), v: z.string() })).default([]),
    attachments: z.array(z.object({
      label: z.string(),
      body: z.string(),
    })).default([]),
    updated: z.string(),
  }),
});

export const collections = { dossiers, evidence };
