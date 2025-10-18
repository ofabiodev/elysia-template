import { Elysia } from "elysia";
import { openapi } from "@elysiajs/openapi";
import { z } from "zod";
import { betterAuthPlugin, OpenAPI } from "@/http/plugins/better-auth";
import { routerPlugin } from "@/http/plugins/router";
import { join } from "path";
import { cors } from "@elysiajs/cors";

const app = new Elysia()
  .use(
    openapi({
      mapJsonSchema: {
        zod: z.toJSONSchema,
      },
      documentation: {
        components: await OpenAPI.components,
        paths: await OpenAPI.getPaths(),
      },
    })
  )
  .use(
    cors({
      origin: "http://localhost:3000",
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  )
  .use(betterAuthPlugin)
  .use(
    routerPlugin({
      routesDir: join(import.meta.dir, "http/routes"),
    })
  )
  .use(betterAuthPlugin)
  .onError(({ code, error, set }) => {
    switch (code) {
      case "VALIDATION":
        set.status = error.status;
        return error.toResponse();
      case "NOT_FOUND":
        return new Response(null, { status: 404 });
      default:
        console.error(error);
        return new Response(null, { status: 500 });
    }
  })
  .listen(3333);

console.log(
  `🔥 HTTP server is running at ${app.server?.hostname}:${app.server?.port}`
);

export type ElysiaApp = typeof app;
