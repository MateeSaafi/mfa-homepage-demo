// Run after npm run build, which exports the pages and their Vercel headers.
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";

const preview = {
  en: "Unofficial design demo",
  fa: "طرح آزمایشی غیررسمی",
  ps: "غیر رسمي ازمایښتي طرحه",
  ar: "تصميم تجريبي غير رسمي",
};

const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8");
const origin = "https://demo.invalid";
const official = new Set([
  "mfa.gov.af",
  "econsulate.mfa.gov.af",
  "maps.app.goo.gl",
]);
const services = [
  "InfoVisa",
  "InfoPassport",
  "DocumentVerification",
  "InfoRoadPass",
].map((name) => "https://econsulate.mfa.gov.af/" + name + ".aspx");
const pages = new Map();
const errors = [];
const policy = JSON.parse(read("out/vercel.json"))
  .headers.find((rule) => rule.source === "/(.*)")
  ?.headers.find(
    (h) => h.key.toLowerCase() === "content-security-policy",
  )?.value;
const sources = policy?.match(/(?:^|;)\s*script-src\s+([^;]+)/i)?.[1];
if (!sources) throw new Error("Missing global script-src policy");
const scriptSources = new Set(sources.trim().split(/\s+/));

function attributes(raw) {
  const attrs = {};
  for (const [, key, value = ""] of raw.matchAll(
    /\s([\w:-]+)(?:="([^"]*)")?/g,
  )) {
    attrs[key.toLowerCase()] = value.replaceAll("&amp;", "&");
  }
  return attrs;
}

// Hash exact script bodies before removing Next's serialized data from the HTML.
function documentMarkup(html, check) {
  let count = 0;
  const markup = html.replace(
    /(<script\b([^>]*)>)([\s\S]*?)<\/script>/gi,
    (_, opening, raw, code) => {
      const { src, type = "" } = attributes(raw);
      const mime = type.split(";")[0].trim();
      const executable =
        !mime ||
        /^(?:module|(?:text|application)\/(?:x-)?(?:java|ecma)script)$/i.test(
          mime,
        );
      if (src === undefined && executable && code.trim()) {
        const digest = createHash("sha256")
          .update(code.replace(/\r\n?/g, "\n"))
          .digest("base64");
        count++;
        check(
          scriptSources.has("'sha256-" + digest + "'"),
          "CSP missing hash for inline script " + count,
        );
      }
      return opening;
    },
  );
  check(count > 0, "Missing inline Next.js scripts");
  return markup
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
}

function tags(markup) {
  return [...markup.matchAll(/<([a-z][\w:-]*)\b([^>]*)>/gi)].map(
    ([, tag, raw]) => ({ tag, ...attributes(raw) }),
  );
}

function checkControls(markup, missions, check) {
  const search = [
    ...markup.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi),
  ].find(([, raw]) => {
    const form = attributes(raw);
    return (
      form.role === "search" && form.class?.split(/\s+/).includes("hero-search")
    );
  });
  check(search, "Missing hero search form");
  const controls = tags(search?.[2] ?? "");
  check(
    controls.some(
      (e) =>
        e.tag === "input" && e.type === "search" && e["aria-label"]?.trim(),
    ),
    "Missing labelled hero search field",
  );
  check(
    controls.some((e) => e.tag === "button" && e.type === "submit"),
    "Missing hero search submit button",
  );

  const select = markup.match(
    /<select\b[^>]*\sid="country"[^>]*>([\s\S]*?)<\/select>/i,
  );
  check(select, "Missing country selector");
  const options = tags(select?.[1] ?? "").filter((e) => e.tag === "option");
  check(
    options[0]?.value === "" &&
      options.slice(1).every((e) => !("selected" in e)),
    "Expected a blank default country",
  );
  const urls = new Set(options.slice(1).map((e) => e.value));
  check(
    options.length === missions.length + 1 &&
      missions.every((m) => urls.has(m.url)),
    "Country options must match all 26 mission URLs",
  );
}

// Link preview clients parse the static head without running JavaScript.
function checkPreview(html, lang, route, check) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const entries = tags(head);
  const meta = (name) =>
    entries.find((e) => (e.property ?? e.name) === name)?.content;
  const base = "https://mfa-homepage-demo.vercel.app";
  const path = `/media/storai-dusk-${lang}.jpg`;
  check(Buffer.byteLength(head) < 300_000, "Oversized document head");
  check(
    meta("og:title")?.includes(preview[lang]),
    "Missing demo label on social preview",
  );
  check(
    meta("og:description")?.trim() && meta("og:description").length <= 80,
    "Check preview summary",
  );
  check(meta("og:url") === base + route, "Incorrect language URL in preview");
  check(
    meta("og:image") === base + path && meta("twitter:image") === base + path,
    "Incorrect social preview image",
  );
  check(
    meta("og:image:width") === "1200" &&
      meta("og:image:height") === "630" &&
      meta("og:image:type") === "image/jpeg" &&
      meta("og:image:alt")?.trim(),
    "Incomplete image metadata",
  );
  const file = new URL("../out" + path, import.meta.url);
  const size = statSync(file, { throwIfNoEntry: false })?.size;
  check(size && size < 600_000, "Missing or oversized WhatsApp preview");
}

for (const lang of Object.keys(preview)) {
  const route = lang === "en" ? "/" : "/" + lang + "/";
  const check = (ok, message) => {
    if (!ok) errors.push(route + " " + message);
  };
  const data = JSON.parse(read("content/" + lang + ".json"));
  check(
    data.missions.length === 26 &&
      new Set(data.missions.map((m) => m.url)).size === 26,
    "Expected 26 distinct missions",
  );
  const codes = data.missions.map((m) => m.code);
  check(
    new Set(codes).size === 26 &&
      codes.every((code) => /^[a-z]{2}$/.test(code)),
    "Expected 26 unique country codes",
  );
  for (const m of data.missions) {
    check(
      m.text.trim() && m.url.startsWith("https://mfa.gov.af/"),
      "Invalid mission " + m.url,
    );
  }

  const html = read("out" + route + "index.html");
  checkPreview(html, lang, route, check);
  const markup = documentMarkup(html, check);
  checkControls(markup, data.missions, check);
  const elements = tags(markup);
  const root = elements.find((e) => e.tag === "html");
  check(root?.lang === (lang === "fa" ? "fa-AF" : lang), "Incorrect language");
  check(root?.dir === (lang === "en" ? "ltr" : "rtl"), "Incorrect direction");
  check(
    elements.some(
      (e) =>
        e.tag === "meta" &&
        e.name === "robots" &&
        /\bnoindex\b/i.test(e.content),
    ),
    "Missing noindex",
  );
  check(
    html.match(/<title>([^<]*)<\/title>/i)?.[1].includes(preview[lang]),
    "Missing demo label in title",
  );

  const ids = new Set();
  const links = new Set();
  const assets = new Set();
  for (const e of elements) {
    if (e.id) {
      check(!ids.has(e.id), "Duplicate id " + e.id);
      ids.add(e.id);
    }
    if (e.tag === "a") {
      check(e.href && e.href !== "#", "Empty link");
      if (e.href) links.add(new URL(e.href, origin + route).href);
    }
    if (["img", "script", "source"].includes(e.tag) && e.src) assets.add(e.src);
    if (
      e.tag === "link" &&
      /^(stylesheet|preload|modulepreload|icon)$/.test(e.rel) &&
      e.href
    )
      assets.add(e.href);
    for (const item of (e.srcset || e.imagesrcset || "").split(",")) {
      if (item.trim()) assets.add(item.trim().split(/\s+/)[0]);
    }
  }
  check(
    elements.some((e) => e.tag === "link" && e.rel === "stylesheet" && e.href),
    "Missing stylesheet",
  );
  check(
    elements.some((e) => e.tag === "script" && e.src),
    "Missing script bundle",
  );
  check(
    elements.some((e) => e.tag === "img" && e.src),
    "Missing page images",
  );
  for (const path of assets) {
    const url = new URL(path, origin + route);
    if (url.protocol === "data:") continue;
    const file = new URL("../out" + url.pathname, import.meta.url);
    check(
      url.origin === origin &&
        statSync(file, { throwIfNoEntry: false })?.isFile(),
      "Missing local asset " + path,
    );
  }
  for (const url of [
    ...services,
    ...data.stories.map((s) => s.url),
    ...data.statements.map((s) => s.url),
  ]) {
    check(links.has(new URL(url).href), "Missing official link " + url);
  }
  pages.set(route, { check, links, ids });
  console.log(
    route,
    links.size,
    "distinct links,",
    assets.size,
    "asset references,",
    data.missions.length,
    "missions",
  );
}

// Cross-page fragments can be checked once every language's IDs are known.
for (const { check, links } of pages.values()) {
  for (const href of links) {
    const url = new URL(href);
    if (url.origin === origin) {
      const target = pages.get(url.pathname.replace(/\/?$/, "/"));
      check(
        target &&
          (!url.hash || target.ids.has(decodeURIComponent(url.hash.slice(1)))),
        "Broken link " + href,
      );
    } else if (!["tel:", "mailto:"].includes(url.protocol)) {
      check(
        url.protocol === "https:" && official.has(url.host),
        "Unexpected destination " + href,
      );
    }
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("All four exported pages passed.");
}
