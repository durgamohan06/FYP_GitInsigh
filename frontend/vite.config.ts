import { defineConfig, type ConfigEnv, type PluginOption } from "vite";
import { fork } from "node:child_process";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

export default defineConfig(async ({ command }: ConfigEnv) => {
  const plugins: PluginOption[] = [
    {
      name: "gitinsight-local-api",
      apply: "serve",
      async configureServer(server) {
        if (process.env.VITE_API_URL || server.config.server.middlewareMode) return;
        const healthy = await fetch("http://localhost:3001/api/health", {
          signal: AbortSignal.timeout(2500),
        }).then(r => r.ok).catch(() => false);
        if (healthy) return;
        const proxy = server.config.server.proxy?.["/api"];
        if (!proxy || typeof proxy === "string") return;
        const child = fork("src/app.ts", [], {
          cwd: resolve(server.config.root, "../backend"),
          execArgv: ["--import", "tsx"],
          env: { ...process.env, GITINSIGHT_VITE_CHILD: "1" },
          windowsHide: true,
        });
        server.httpServer?.once("close", () => child.kill());
        await new Promise<void>((done) => {
          child.once("message", port => {
            if (typeof port === "number") proxy.target = `http://127.0.0.1:${port}`;
            done();
          });
          child.once("exit", () => done());
          child.once("error", () => done());
        });
      },
    },
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({
      // TanStack Start server entry — SSR only, no API handlers
      server: { entry: "server" },
    }),
    react(),
  ];

  // Include nitro only during production builds
  if (command === "build") {
    try {
      const { nitro } = await import("nitro/vite");
      plugins.push(
        nitro({
          defaultPreset: "node-server",
        }),
      );
    } catch {
      // nitro is optional — skip if not installed
    }
  }

  return {
    plugins,
    css: { transformer: "lightningcss" as const },
    resolve: {
      alias: { "@": `${process.cwd()}/src` },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
      ],
    },
    server: {
      host: "0.0.0.0",
      port: 8080,
      proxy: {
        // Proxy all /api/* requests to the Express backend
        "/api": {
          target: process.env.VITE_API_URL ?? "http://localhost:3001",
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
