import { pgTable, integer, text, real, serial } from "drizzle-orm/pg-core";

export const profile = pgTable("profile", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  raceDate: text("race_date").notNull(),
  vo2max: real("vo2max").notNull(),
  maxHr: integer("max_hr").notNull(),
  restingHr: integer("resting_hr").notNull(),
  mafHr: integer("maf_hr").notNull(),
  bodyWeightKg: real("body_weight_kg").notNull(),
  timezone: text("timezone").notNull(),
});

export const hrZones = pgTable("hr_zones", {
  id: integer("id").primaryKey(),
  zone: integer("zone").notNull(),
  name: text("name").notNull(),
  lowerBpm: integer("lower_bpm").notNull(),
  upperBpm: integer("upper_bpm").notNull(),
  description: text("description").notNull(),
});

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  type: text("type").notNull(),
  durationMin: integer("duration_min").notNull(),
  distanceKm: real("distance_km"),
  avgHr: integer("avg_hr"),
  maxHr: integer("max_hr"),
  rpe: integer("rpe"),
  notes: text("notes"),
  completed: integer("completed").notNull().default(1),
});

export const planWeeks = pgTable("plan_weeks", {
  id: integer("id").primaryKey(),
  weekNumber: integer("week_number").notNull(),
  startDate: text("start_date").notNull(),
  phase: text("phase").notNull(),
  focus: text("focus").notNull(),
  targetHours: real("target_hours").notNull(),
  targetKm: real("target_km").notNull(),
  notes: text("notes").notNull().default(""),
});

export const fuelingItems = pgTable("fueling_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  carbsG: real("carbs_g").notNull(),
  sodiumMg: real("sodium_mg"),
  calories: integer("calories"),
  serving: text("serving").notNull(),
  notes: text("notes"),
});

export const fuelingPlan = pgTable("fueling_plan", {
  id: serial("id").primaryKey(),
  raceHour: integer("race_hour").notNull(),
  clockTime: text("clock_time").notNull(),
  fuelingItemId: integer("fueling_item_id"),
  quantity: real("quantity").notNull(),
  waterMl: integer("water_ml").notNull(),
  notes: text("notes"),
});

export const metrics = pgTable("metrics", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  restingHr: integer("resting_hr"),
  hrvMs: integer("hrv_ms"),
  sleepHours: real("sleep_hours"),
  weightKg: real("weight_kg"),
  fastingHours: real("fasting_hours"),
  notes: text("notes"),
});
