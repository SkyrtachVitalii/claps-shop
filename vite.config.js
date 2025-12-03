import { defineConfig } from "vite";
import path from "path";
import fs from "fs-extra";

export default defineConfig({
  root: "./",
  publicDir: false, // ⛔ не копіювати публічні файли (включно з img)
  build: {
    cssCodeSplit: false, // <-- не генеруємо style.css окремо
    assetsInlineLimit: 0, // залишити, якщо не хочеш інлайнів зображень
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: "index.html",
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith(".css")) {
            // CSS тепер не генерується, але на всяк випадок
            return "style.css";
          }
          return assetInfo.name || "[name]";
        },
        entryFileNames: "script.js",
      },
    },
    minify: "terser",
  },
  plugins: [
    {
      name: "custom-postprocess",
      writeBundle: async () => {
        const distPath = path.resolve(__dirname, "dist");
        const devPathCSS = path.resolve(__dirname, "css");
        const devPathJS = path.resolve(__dirname, "js");
        const htmlPath = path.join(distPath, "index.html");
        const cssPath = path.join(devPathCSS, "style.css");
        const jsPath = path.join(devPathJS, "script.js");

        const newImagePath = "/minio/claps/shop/img/";

        try {
          const htmlRaw = await fs.readFile(htmlPath, "utf-8");
          const cssRaw = await fs.readFile(cssPath, "utf-8");
          const cssFixed = cssRaw.replace(
  /url\(\s*(['"]?)\/img\/([^"')]+)\1\s*\)/g,
  (m, q, tail) => `url("${newImagePath}${tail}")`
);
          const jsRaw = (await fs.readFile(jsPath, "utf-8")).replace(
            /\/img\//g,
            newImagePath
          );

          let html = htmlRaw
            .replace(/<!DOCTYPE[^>]*>/i, "")
            .replace(/<html[^>]*>/gi, "")
            .replace(/<\/html>/gi, "")
            .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, "")
            .replace(/<body[^>]*>/gi, "")
            .replace(/<\/body>/gi, "")
            .replace(/<!--[\s\S]*?-->/g, "")
            .replace(
              /<section class="inserted-content" id="inserted-content">/,
              `<style>${cssFixed}</style><section class="inserted-content" id="inserted-content">`
            )
            .replace(/<script\s+src=["']\/js\/script\.js["']><\/script>/g, "")
            .replace(/<\/section>/gi, `<script>${jsRaw}</script>`)

            // ⬇️ Переписуємо шлях до зображень у src
            .replace(
              /src=["']\/(?:img\/)?([^"']+\.(?:svg|webp|png|jpg|jpeg))["']/g,
              `src="${newImagePath}$1"`
            )
            .replace(/srcset=(["'])(.*?)\1/g, (match, quote, value) => {
              // Кожен srcset може мати декілька розділених комами варіантів
              const updated = value
                .split(",")
                .map((entry) => {
                  const [url, descriptor] = entry.trim().split(/\s+/);
                  const filename = url.split("/").pop();
                  return `${newImagePath}${filename} ${
                    descriptor || ""
                  }`.trim();
                })
                .join(", ");
              return `srcset=${quote}${updated}${quote}`;
            })
            .replace(
              /(image-set|-webkit-image-set)\(([\s\S]*?)\)/g,
              (match, fn, content) => {
                const updated = content
                  .split(",")
                  .map((entry) => {
                    // Витягуємо url(...)
                    const urlMatch = entry.match(
                      /url\(["']?\/img\/([^"')]+)["']?\)/
                    );
                    if (urlMatch) {
                      const filename = urlMatch[1];
                      // Повертаємо url з новим шляхом + descriptor (1x, 2x…)
                      return entry.replace(
                        /url\(["']?\/img\/[^"')]+["']?\)/,
                        `url("${newImagePath}${filename}")`
                      );
                    }
                    return entry;
                  })
                  .join(", ");
                return `${fn}(${updated})`;
              }
            )
            .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n\r]*/g, "")
            .replace(/\n|\r|\t/g, "")
            .replace(/\s{2,}/g, " ")
            .replace(/>\s+</g, "><")
            .trim();

          await fs.writeFile(htmlPath, html);
          console.log("✅ Post-processing complete!");
        } catch (err) {
          console.error("❌ Post-processing error:", err);
        }
      },
    },
  ],
});
