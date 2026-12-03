import { defineConfig } from 'astro/config';

// 纯静态输出：页面上 0 行 JS。
// 不引入任何集成（React / Tailwind / sitemap），除非真的需要。
export default defineConfig({
  // GitHub Pages 项目页：https://<user>.github.io/<repo>/
  site: 'https://irregularseason.github.io',
  base: '/dossier',                        // 换自定义域名时改成 '/'
  output: 'static',
  compressHTML: true,
  build: {
    format: 'directory',              // 产出 /index.html
    inlineStylesheets: 'always',      // 全部 CSS 内联进 <head>，省一次往返
  },
  devToolbar: { enabled: false },
});
