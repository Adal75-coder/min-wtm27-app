import type { Config } from "@netlify/functions";
import { asc, desc, lte } from "drizzle-orm";
import { db } from "../../db/index.js";
import { planWeeks } from "../../db/schema.js";
import { ensureSeeded } from "../../db/seed.js";

export default async (req: Request) => {
  await ensureSeeded();

  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  const { pathname } = new URL(req.url);

  if (pathname === "/api/plan-weeks/current") {
    const today = new Date().toISOString().slice(0, 10);
    const rows = await db
      .select()
      .from(planWeeks)
      .where(lte(planWeeks.startDate, today))
      .orderBy(desc(planWeeks.startDate))
      .limit(1);
    if (rows.length > 0) return Response.json(rows[0]);

    const [first] = await db.select().from(planWeeks).orderBy(asc(planWeeks.startDate)).limit(1);
    return Response.json(first ?? null);
  }

  const rows = await db.select().from(planWeeks).orderBy(asc(planWeeks.weekNumber));
  return Response.json(rows);
};

export const config: Config = {
  path: ["/api/plan-weeks", "/api/plan-weeks/current"],
};
