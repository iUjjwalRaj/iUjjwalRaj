import { build } from "esbuild";
import {
  readFileSync as read,
  mkdirSync,
  cpSync,
  existsSync,
  writeFileSync,
} from "node:fs";
const folder = "dist";
mkdirSync(folder + "/server", { recursive: true });
mkdirSync(folder + "/.openai", { recursive: true });
if (existsSync(".openai/hosting.json"))
  cpSync(".openai/hosting.json", folder + "/.openai/hosting.json");
else writeFileSync(folder + "/.openai/hosting.json", '{"d1":"DB"}');
cpSync("drizzle", folder + "/drizzle", { recursive: true });
const { outputFiles } = await build({
  entryPoints: ["src/app.jsx"],
  bundle: true,
  minify: true,
  write: false,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const assets = {
  html: read("src/index.html", "utf8"),
  css: read("src/app.css", "utf8"),
  js: outputFiles[0].text,
};
const font = read(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
).toString("base64");
await build({
  entryPoints: ["worker/index.js"],
  bundle: true,
  format: "esm",
  outfile: folder + "/server/index.js",
  plugins: [
    {
      name: "assets",
      setup(b) {
        b.onResolve({ filter: /^nyktauri:assets$/ }, () => ({
          path: "assets",
          namespace: "inline",
        }));
        b.onLoad({ filter: /.*/, namespace: "inline" }, () => ({
          contents:
            "export const {html,css,js}=" +
            JSON.stringify(assets) +
            '; export const font=Uint8Array.from(atob("' +
            font +
            '"),c=>c.charCodeAt(0))',
        }));
      },
    },
  ],
});
