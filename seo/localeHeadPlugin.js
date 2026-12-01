import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

/*
  After the build, write dist/<locale>/index.html: a copy of dist/index.html
  with a localized <head> (lang, title, description, canonical, og/twitter,
  JSON-LD). Body and scripts are untouched. Vercel serves the file for
  /<locale> (see vercel.json); hreflang alternates live in public/sitemap.xml.
*/
const SITE = "https://ferrasage.com";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function replaceOnce(html, re, value, label) {
  if (!re.test(html)) throw new Error(`localeHead: "${label}" not found in index.html`);
  return html.replace(re, value);
}

export function localeHead(locales) {
  let outDir;
  return {
    name: "locale-head",
    apply: "build",
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const base = readFileSync(resolve(outDir, "index.html"), "utf8");
      for (const l of locales) {
        const url = SITE + l.path;
        const meta = (attr, key) =>
          new RegExp(`<meta\\s[^>]*${attr}="${key}"[^>]*\\/?>`, "s");
        let h = base;
        h = replaceOnce(h, /<html lang="[^"]*">/, `<html lang="${l.lang}">`, "html lang");
        h = replaceOnce(h, /<title>.*?<\/title>/s, `<title>${esc(l.title)}</title>`, "title");
        h = replaceOnce(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`, "canonical");
        h = replaceOnce(h, meta("name", "description"), `<meta name="description" content="${esc(l.description)}" />`, "description");
        h = replaceOnce(h, meta("property", "og:title"), `<meta property="og:title" content="${esc(l.title)}" />`, "og:title");
        h = replaceOnce(h, meta("property", "og:description"), `<meta property="og:description" content="${esc(l.description)}" />`, "og:description");
        h = replaceOnce(h, meta("property", "og:url"), `<meta property="og:url" content="${url}" />\n    <meta property="og:locale" content="${l.ogLocale}" />`, "og:url");
        h = replaceOnce(h, meta("name", "twitter:title"), `<meta name="twitter:title" content="${esc(l.title)}" />`, "twitter:title");
        h = replaceOnce(h, meta("name", "twitter:description"), `<meta name="twitter:description" content="${esc(l.description)}" />`, "twitter:description");
        h = replaceOnce(
          h,
          /<script type="application\/ld\+json">.*?<\/script>/s,
          `<script type="application/ld+json">${JSON.stringify(l.jsonLd).replace(/</g, "\\u003c")}</script>`,
          "JSON-LD",
        );
        const dir = resolve(outDir, l.path.replace(/^\//, ""));
        mkdirSync(dir, { recursive: true });
        writeFileSync(resolve(dir, "index.html"), h);
      }
    },
  };
}
