import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (path) => readFileSync("dist" + path);
const uri = (path, type) =>
  "data:" + type + ";base64," + read(path).toString("base64");
const html = read("/index.html").toString();
const jsFile = html.match(/src="([^"]+\.js)"/)[1];
const cssFile = html.match(/href="([^"]+\.css)"/)[1];
const css = read(cssFile)
  .toString()
  .replaceAll("/assets/environments/late-environments/campfire.png", (path) =>
    uri(path, "image/png"),
  )
  .replace(/\/assets\/[\w.-]+\.woff2?/g, (path) =>
    uri(path, "font/" + path.split(".").at(-1)),
  );
const path = "/assets/asset-manifest.json";
const manifest = JSON.parse(read(path));
delete manifest.library;
for (const asset of manifest.assets)
  asset.path = uri(asset.path, "image/" + asset.path.split(".").at(-1));
let js = read(jsFile).toString();
assert(js.includes(path));
js = js
  .replace(
    path,
    "data:application/json;base64," +
      Buffer.from(JSON.stringify(manifest)).toString("base64"),
  )
  .replaceAll("</script", "<\\/script");
const page = html
  .replace(/<script[^>]*><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace("</body>", () => '<script type="module">' + js + "</script></body>");
assert(!page.includes('src="/assets/') && !page.includes("url(/assets/"));
writeFileSync("docs/design/visual-review/phase-01-local/Dino-Camp.html", page);
console.log("Portable build", Buffer.byteLength(page), "bytes");
