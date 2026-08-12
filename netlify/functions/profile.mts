import type { Config } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { profile } from "../../db/schema.js";
import { ensureSeeded } from "../../db/seed.js";

export default async (req: Request) => {
  await ensureSeeded();

  if (req.method === "GET") {
    const [row] = await db.select().from(profile).limit(1);
    return Response.json(row ?? null);
  }

  if (req.method === "PATCH") {
    const body = await req.json();
    const [updated] = await db
      .update(profile)
      .set({
        name: body.name,
        raceDate: body.raceDate,
        vo2max: body.vo2max,
        maxHr: body.maxHr,
        restingHr: body.restingHr,
        mafHr: body.mafHr,
        bodyWeightKg: body.bodyWeightKg,
        timezone: body.timezone,
      })
      .where(eq(profile.id, 1))
      .returning();
    return Response.json(updated);
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/profile",
};
