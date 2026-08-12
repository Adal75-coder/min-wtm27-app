import type { Config } from "@netlify/functions";
import { asc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { hrZones } from "../../db/schema.js";
import { ensureSeeded } from "../../db/seed.js";

export default async (req: Request) => {
  await ensureSeeded();

  if (req.method === "GET") {
    const rows = await db.select().from(hrZones).orderBy(asc(hrZones.zone));
    return Response.json(rows);
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/zones",
};
