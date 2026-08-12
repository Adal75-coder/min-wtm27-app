import type { Config } from "@netlify/functions";
import { reseedDefaults } from "../../db/seed.js";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const body = await req.json().catch(() => ({}));
  await reseedDefaults(Boolean(body.wipeWorkouts));

  return Response.json({ ok: true });
};

export const config: Config = {
  path: "/api/reseed",
};
