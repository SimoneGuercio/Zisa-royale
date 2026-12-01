const {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} = require("node:fs");
const { buildSync } = require("esbuild");

const manifest = ".openai/hosting.json";
mkdirSync("dist/server", { recursive: true });
mkdirSync("dist/.openai", { recursive: true });
copyFileSync(manifest, "dist/.openai/hosting.json");
const bundle = buildSync({
  entryPoints: ["public/arena.js"],
  bundle: true,
  minify: true,
  format: "esm",
  write: false,
}).outputFiles[0].text;
const html = readFileSync("index.html", "utf8")
  .replace('<html lang="it">', '<html lang="it" data-hosted>')
  .replace('<script src="/socket.io/socket.io.js"></script>', "")
  .replace(/<script type="importmap">[\s\S]*?<\/script>/, "");
const assets = {
  "/": { type: "text/html; charset=utf-8", content: html },
  "/index.html": { type: "text/html; charset=utf-8", content: html },
  "/public/arena.js": {
    type: "application/javascript; charset=utf-8",
    content: bundle,
  },
};
for (const name of ["zisa.css", "game.js", "transport.js"]) {
  assets["/public/" + name] = {
    type: name.endsWith(".css")
      ? "text/css; charset=utf-8"
      : "application/javascript; charset=utf-8",
    content: readFileSync("public/" + name, "utf8"),
  };
}
buildSync({
  entryPoints: ["deploy/worker.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outfile: "dist/server/index.js",
  banner: { js: "const embeddedAssets=" + JSON.stringify(assets) + ";" },
  write: false,
}).outputFiles.forEach((file) => writeFileSync(file.path, file.text));
