/**
 * 站点部署在子路径（GitHub Pages 项目页是 /<repo>/），
 * 所以所有站内绝对路径都要过一遍 base，否则 /evidence/... 会 404。
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function withBase(path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  return `${BASE}${path.startsWith('/') ? path : '/' + path}`;
}
