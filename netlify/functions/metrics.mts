import type { Config } from "@netlify/functions";
import { asc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { metrics } from "../../db/schema.js";
import { ensureSeeded } from "../../db/seed.js";

export default async (req: Request) => {
  await ensureSeeded();

  if (req.method === "GET") {
    const rows = await db.select().from(metrics).orderBy(asc(metrics.date));
    return Response.json(rows);
  }

  if (req.method === "POST") {
    const body = await req.json();
    const [created] = await db
      .insert(metrics)
      .values({
        date: body.date,
        restingHr: body.restingHr ?? null,
        hrvMs: body.hrvMs ?? null,
        sleepHours: body.sleepHours ?? null,
        weightKg: body.weightKg ?? null,
        fastingHours: body.fastingHours ?? null,
        notes: body.notes ?? null,
      })
      .returning();
    return Response.json(created, { status: 201 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/metrics",
};
