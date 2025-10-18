import type { ElysiaApp } from "@/index";
import { z } from "zod";

export default (app: ElysiaApp) =>
  app.get(
    "",
    ({ params, user }) => {
      const userId = params.id;
      const userName = user.name;

      return { id: userId, name: userName };
    },
    {
      auth: true,
      params: z.object({
        id: z.string(),
      }),
      response: {
        200: z.object({
          id: z.string(),
          name: z.string(),
        }),
      },
    }
  );
