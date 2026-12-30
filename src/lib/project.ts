import registry from "~/generated/registry.json";

export type Files = Record<string, string>;
export const ENTRY = "/src/App.tsx";
export const shared: Files = registry.files;
export const isShared = (path: string) => path in shared || /^\/src\/(components\/acme|lib|styles)\//.test(path);
export const full = (own: Files): Files => ({ ...shared, ...own });

/** 아직 쓰지 않은 파일을 불러오는 중이라면 그리지 않고 기다립니다. */
export function complete(own: Files) {
  if (!own[ENTRY]) return false;
  const all = full(own);
  return Object.entries(own).every(([path, code]) =>
    [...code.matchAll(/from\s+["']((?:@\/|\.)[^"']+)["']/g)].every(([, id]) => {
      const base = id.startsWith("@/") ? `/src/${id.slice(2)}` : new URL(id, `file://${path}`).pathname;
      return [base, `${base}.tsx`, `${base}.ts`, `${base}/index.ts`, `${base}/index.tsx`].some((p) => p in all);
    }));
}

/** 내려받아 npm install, npm run dev만 하면 도는 Vite 프로젝트로 묶습니다. */
export async function toZip(own: Files): Promise<Blob> {
  const { strToU8, zipSync } = await import("fflate");
  const out: Files = Object.fromEntries(Object.entries(full(own)).map(([p, c]) => [p.slice(1), c]));
  out["package.json"] = JSON.stringify({
    name: "acme-screen", private: true, type: "module", scripts: { dev: "vite", build: "vite build" },
    dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", "wanted-sans": "^1.0.3", "@fontsource-variable/jetbrains-mono": "^5.0.0" },
    devDependencies: { "@tailwindcss/vite": "^4.1.0", "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", "@vitejs/plugin-react": "^5.0.0", tailwindcss: "^4.1.0", typescript: "^5.9.0", vite: "^7.0.0" },
  }, null, 2);
  out["vite.config.ts"] = `import { fileURLToPath } from "node:url";\nimport tailwindcss from "@tailwindcss/vite";\nimport react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\n\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },\n});\n`;
  out["tsconfig.json"] = JSON.stringify({ compilerOptions: { target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, paths: { "@/*": ["./src/*"] } }, include: ["src"] }, null, 2);
  out["index.html"] = `<!doctype html>\n<html lang="${/[가-힣]/.test(Object.values(own).join("")) ? "ko" : "en"}" data-theme="light">\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <title>acme</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`;
  out["src/main.tsx"] = `import { createRoot } from "react-dom/client";\nimport "wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css";\nimport "@fontsource-variable/jetbrains-mono";\nimport "./index.css";\nimport App from "./App";\n\ncreateRoot(document.getElementById("root")!).render(<App />);\n`;
  out["src/index.css"] = `@import "tailwindcss";\n@import "./styles/tokens.css";\n`;
  const zip = zipSync(Object.fromEntries(Object.entries(out).map(([p, c]) => [`acme-screen/${p}`, strToU8(c)])));
  return new Blob([zip as Uint8Array<ArrayBuffer>], { type: "application/zip" });
}
