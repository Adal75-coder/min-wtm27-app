import type { Config } from "@netlify/functions";
import { desc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { workouts } from "../../db/schema.js";
import { ensureSeeded } from "../../db/seed.js";

export default async (req: Request) => {
  await ensureSeeded();

  if (req.method === "GET") {
    const rows = await db.select().from(workouts).orderBy(desc(workouts.date));
    return Response.json(rows);
  }

  if (req.method === "POST") {
    const body = await req.json();
    const [created] = await db
      .insert(workouts)
      .values({
        date: body.date,
        type: body.type,
        durationMin: body.durationMin,
        distanceKm: body.distanceKm ?? null,
        avgHr: body.avgHr ?? null,
        maxHr: body.maxHr ?? null,
        rpe: body.rpe ?? null,
        notes: body.notes ?? null,
        completed: body.completed ?? 1,
      })
      .returning();
    return Response.json(created, { status: 201 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/workouts",
};
