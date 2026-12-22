// Add Vercel response headers to the standalone static export, including
// hashes for this build's inline Next.js bootstrap scripts, without unsafe-inline.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const hashes = new Set();
for (const name of readdirSync("out", { recursive: true }).filter((p) =>
  p.endsWith(".html"),
)) {
  const page = readFileSync("out/" + name, "utf8");
  for (const [, code] of page.matchAll(
    /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    if (code.trim())
      hashes.add(
        "'sha256-" +
          createHash("sha256")
            .update(code.replace(/\r\n/g, "\n"))
            .digest("base64") +
          "'",
      );
  }
}
if (!hashes.size)
  throw new Error(
    "No inline scripts in Next.js output, review headers before deployment",
  );
const policy = `default-src 'self'; script-src 'self' ${[...hashes].join(" ")}; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
if (policy.length > 7500)
  throw new Error("Review header size before deployment");
const header = (key, value) => ({ key, value });
const deploy = {
  trailingSlash: true,
  headers: [
    {
      source: "/(.*)",
      headers: [
        header("Content-Security-Policy", policy),
        header("X-Robots-Tag", "noindex, nofollow, noarchive"),
        header("Referrer-Policy", "no-referrer"),
        header("X-Content-Type-Options", "nosniff"),
      ],
    },
    {
      source: "/(fonts|media)/(.*)",
      headers: [
        header(
          "Cache-Control",
          "public, max-age=604800, stale-while-revalidate=86400",
        ),
      ],
    },
    {
      source: "/_next/static/(.*)",
      headers: [header("Cache-Control", "public, max-age=31536000, immutable")],
    },
  ],
};
writeFileSync("out/vercel.json", JSON.stringify(deploy, null, 2) + "\n");
