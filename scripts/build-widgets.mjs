import { build } from "vite";
import { readFileSync } from "node:fs";

const widgets = JSON.parse(readFileSync("widgets.config.json", "utf8"));

for (const widget of widgets) {
  process.env.WIDGET_NAME = widget.distName;
  await build({ configFile: "vite.widget.config.ts" });
}
