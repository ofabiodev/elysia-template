import Elysia from "elysia";
import { readdirSync, statSync } from "fs";
import { join, relative, sep } from "path";

interface RouterPluginOptions {
  routesDir: string;
  legacyMode?: boolean;
}

function toRoutePath(baseDir: string, filePath: string, legacyMode: boolean) {
  const relPath = relative(baseDir, filePath).replaceAll("\\", "/");

  if (legacyMode) {
    return "/" + relPath.replace(/\.ts$/, "");
  }

  let route = "/" + relPath.replace(/\.ts$/, "");

  route = route.replace(/\/index$/, "");

  route = route.replace(/\[([^\]]+)\]/g, ":$1");

  if (route === "/index") route = "/";

  return route;
}

export const routerPlugin = (options: RouterPluginOptions) =>
  new Elysia({ name: "router" }).use((app) => {
    const { routesDir, legacyMode = false } = options;

    const walk = (dir: string): string[] => {
      const entries = readdirSync(dir);
      const files: string[] = [];
      for (const entry of entries) {
        const fullPath = join(dir, entry);
        const stat = statSync(fullPath);
        if (stat.isDirectory()) {
          files.push(...walk(fullPath));
        } else if (entry.endsWith(".ts")) {
          files.push(fullPath);
        }
      }
      return files;
    };

    const routeFiles = walk(routesDir);

    for (const file of routeFiles) {
      const routeModule = require(file);
      const route = routeModule.default ?? routeModule;

      if (typeof route !== "function") continue;

      if (legacyMode) {
        app.use(route);
      } else {
        const routePath = toRoutePath(routesDir, file, legacyMode);
        const subApp = new Elysia().group(routePath, route);
        app.use(subApp);
      }
    }

    return app;
  });