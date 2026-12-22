import http from "node:http";
import { readFileSync, statSync } from "node:fs";
import { resolve, sep, extname, join } from "node:path";
const root = resolve("out");
const config = JSON.parse(readFileSync("out/vercel.json", "utf8"));
const types = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain",
  ".css": "text/css",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
};
const port = Number(process.env.PORT || 8764);
const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = resolve(root, "." + decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root + sep)) throw Error();
    if (statSync(path).isDirectory()) path = join(path, "index.html");
    const content = readFileSync(path);
    for (const header of config.headers[0].headers)
      res.setHeader(header.key, header.value);
    res.setHeader(
      "Content-Type",
      types[extname(path)] || "application/octet-stream",
    );
    res.end(content);
  } catch {
    res.writeHead(404).end("Page not found");
  }
});
server.listen(port, "127.0.0.1", () =>
  console.log(`Local preview http://127.0.0.1:${port}/`),
);
