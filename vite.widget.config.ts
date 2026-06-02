import react from "@vitejs/plugin-react";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import widgets from "./widgets.config.json";

type WidgetConfig = {
  bundleName: string;
  distName: string;
  entry: string;
  globalName: string;
  tagName: string;
};

const widgetsDistDir = "widgets-dist";
const defaultWidgetName = "schedule";
const widgetConfigs = widgets as WidgetConfig[];

function getWidget(distName: string) {
  const widget = widgetConfigs.find((item) => item.distName === distName);

  if (!widget) {
    throw new Error(
      `Unknown widget "${distName}". Available widgets: ${widgetConfigs
        .map((item) => item.distName)
        .join(", ")}`,
    );
  }

  return widget;
}

function normalizeOrigin(origin: string) {
  return origin.replace(/\/+$/, "");
}

function createTildaSnippet({
  bundleName,
  hostOrigin,
  tagName,
  widgetDistName,
}: {
  bundleName: string;
  hostOrigin: string;
  tagName: string;
  widgetDistName: string;
}) {
  const assetsBaseUrl = [
    normalizeOrigin(hostOrigin),
    widgetsDistDir,
    widgetDistName,
  ].join("/");

  return `<${tagName}></${tagName}>

<link rel="stylesheet" href="${assetsBaseUrl}/${bundleName}.css" />
<script src="${assetsBaseUrl}/${bundleName}.js"></script>
`;
}

function tildaSnippetPlugin({
  bundleName,
  hostOrigin,
  outDir,
  tagName,
  widgetDistName,
}: {
  bundleName: string;
  hostOrigin: string;
  outDir: string;
  tagName: string;
  widgetDistName: string;
}): Plugin {
  return {
    name: "tilda-snippet",
    closeBundle() {
      const snippetPath = join(outDir, "tilda-snippet.html");
      const snippet = createTildaSnippet({
        bundleName,
        hostOrigin,
        tagName,
        widgetDistName,
      });

      mkdirSync(dirname(snippetPath), { recursive: true });
      writeFileSync(snippetPath, snippet, "utf8");
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const widget = getWidget(
    process.env.WIDGET_NAME || env.WIDGET_NAME || defaultWidgetName,
  );
  const hostOrigin = process.env.WIDGET_HOST_ORIGIN || env.WIDGET_HOST_ORIGIN;

  if (!hostOrigin) {
    throw new Error("WIDGET_HOST_ORIGIN is required. See .env.example.");
  }

  const outDir = posix.join(widgetsDistDir, widget.distName);

  return {
    define: {
      "process.env.NODE_ENV": JSON.stringify(
        mode === "production" ? "production" : "development",
      ),
    },
    plugins: [
      react(),
      tildaSnippetPlugin({
        bundleName: widget.bundleName,
        hostOrigin,
        outDir,
        tagName: widget.tagName,
        widgetDistName: widget.distName,
      }),
    ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        "@schedule": fileURLToPath(
          new URL("./src/widgets/schedule", import.meta.url),
        ),
        "@shared": fileURLToPath(new URL("./src/shared", import.meta.url)),
      },
    },
    build: {
      emptyOutDir: true,
      lib: {
        entry: fileURLToPath(new URL(widget.entry, import.meta.url)),
        fileName: widget.bundleName,
        formats: ["iife"],
        name: widget.globalName,
      },
      outDir,
      rollupOptions: {
        output: {
          assetFileNames: `${widget.bundleName}.[ext]`,
          entryFileNames: `${widget.bundleName}.js`,
        },
      },
    },
  };
});
