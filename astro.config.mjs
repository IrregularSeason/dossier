import { defineConfig } from 'astro/config';

// 纯静态输出：页面上 0 行 JS。
// 不引入任何集成（React / Tailwind / sitemap），除非真的需要。
export default defineConfig({
  site: 'https://example.com',        // 换成你的域名，影响 canonical 与 sitemap
  output: 'static',
  compressHTML: true,
  build: {
    format: 'directory',              // 产出 /index.html
    inlineStylesheets: 'always',      // 全部 CSS 内联进 <head>，省一次往返
  },
  devToolbar: { enabled: false },
});
