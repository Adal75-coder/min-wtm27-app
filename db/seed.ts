import { db } from "./index.js";
import { profile, hrZones, workouts, planWeeks, fuelingItems, fuelingPlan, metrics } from "./schema.js";

const RACE_DATE = "2027-06-26T12:00:00+01:00";
const PROGRAM_WEEKS = 52;

function defaultProfile() {
  return {
    id: 1,
    name: "Athlete",
    raceDate: RACE_DATE,
    vo2max: 48.5,
    maxHr: 190,
    restingHr: 52,
    mafHr: 138,
    bodyWeightKg: 78,
    timezone: "Europe/London",
  };
}

function defaultZones() {
  const maxHr = 190;
  const pct = (lo: number, hi: number) => [Math.round(maxHr * lo), Math.round(maxHr * hi)];
  const [z1lo, z1hi] = pct(0.5, 0.6);
  const [z2lo, z2hi] = pct(0.6, 0.7);
  const [z3lo, z3hi] = pct(0.7, 0.8);
  const [z4lo, z4hi] = pct(0.8, 0.9);
  const [z5lo, z5hi] = pct(0.9, 1.0);
  return [
    { id: 1, zone: 1, name: "Recovery", lowerBpm: z1lo, upperBpm: z1hi, description: "Easy recovery effort, fully conversational" },
    { id: 2, zone: 2, name: "Aerobic (MAF)", lowerBpm: z2lo, upperBpm: z2hi, description: "Base-building aerobic pace, nose-breathing sustainable" },
    { id: 3, zone: 3, name: "Tempo", lowerBpm: z3lo, upperBpm: z3hi, description: "Comfortably hard, race-pace endurance work" },
    { id: 4, zone: 4, name: "Threshold", lowerBpm: z4lo, upperBpm: z4hi, description: "Hard, sustainable for 20-40 minutes" },
    { id: 5, zone: 5, name: "VO2 Max", lowerBpm: z5lo, upperBpm: z5hi, description: "Maximal effort, short intervals only" },
  ];
}

const PHASES: Array<{ upTo: number; phase: string; focus: string }> = [
  { upTo: 20, phase: "Base", focus: "Aerobic base building (MAF)" },
  { upTo: 32, phase: "Build", focus: "Aerobic volume + strength build" },
  { upTo: 42, phase: "Specific", focus: "Race-specific brick sessions & obstacle work" },
  { upTo: 48, phase: "Peak", focus: "Peak volume & back-to-back long efforts" },
  { upTo: 51, phase: "Taper", focus: "Taper & recovery" },
  { upTo: 52, phase: "Race", focus: "Race week — WTM27" },
];

function phaseFor(weekNumber: number) {
  return PHASES.find((p) => weekNumber <= p.upTo)!;
}

function defaultPlanWeeks() {
  const raceDate = new Date(RACE_DATE);
  const programStart = new Date(raceDate.getTime() - PROGRAM_WEEKS * 7 * 24 * 60 * 60 * 1000);
  const weeks = [];
  for (let weekNumber = 1; weekNumber <= PROGRAM_WEEKS; weekNumber++) {
    const startDate = new Date(programStart.getTime() + (weekNumber - 1) * 7 * 24 * 60 * 60 * 1000);
    const { phase, focus } = phaseFor(weekNumber);
    const isDeload = weekNumber % 4 === 0 && phase !== "Taper" && phase !== "Race";

    let targetHours: number;
    let targetKm: number;
    if (phase === "Base") {
      targetHours = 6 + (weekNumber - 1) * (3 / 19);
      targetKm = 40 + (weekNumber - 1) * (15 / 19);
    } else if (phase === "Build") {
      const i = weekNumber - 21;
      targetHours = 9 + i * (2 / 11);
      targetKm = 55 + i * (10 / 11);
    } else if (phase === "Specific") {
      const i = weekNumber - 33;
      targetHours = 11 + i * (2 / 9);
      targetKm = 65 + i * (7 / 9);
    } else if (phase === "Peak") {
      const i = weekNumber - 43;
      targetHours = 13 + i * (1 / 5);
      targetKm = 75 + i * (3 / 5);
    } else if (phase === "Taper") {
      const i = weekNumber - 49;
      targetHours = 10 - i * 3;
      targetKm = 55 - i * 18;
    } else {
      targetHours = 24;
      targetKm = 30;
    }
    if (isDeload) {
      targetHours *= 0.7;
      targetKm *= 0.7;
    }

    weeks.push({
      id: weekNumber,
      weekNumber,
      startDate: startDate.toISOString().slice(0, 10),
      phase,
      focus: isDeload ? `${focus} (deload)` : focus,
      targetHours: Math.round(targetHours * 10) / 10,
      targetKm: Math.round(targetKm * 10) / 10,
      notes: "",
    });
  }
  return weeks;
}

function defaultFuelingItems() {
  return [
    { name: "Maurten Gel 100", category: "Carbohydrate", carbsG: 25, sodiumMg: 14, calories: 100, serving: "1 gel", notes: null },
    { name: "Tailwind Endurance Fuel", category: "Carbohydrate", carbsG: 50, sodiumMg: 310, calories: 200, serving: "2 scoops in 500ml water", notes: null },
    { name: "SaltStick Cap", category: "Electrolyte", carbsG: 0, sodiumMg: 215, calories: 0, serving: "1 capsule", notes: null },
    { name: "Banana", category: "Real Food", carbsG: 27, sodiumMg: 1, calories: 105, serving: "1 medium", notes: null },
    { name: "Peanut Butter Sandwich", category: "Real Food", carbsG: 30, sodiumMg: 380, calories: 280, serving: "half sandwich", notes: "Night-time calorie-dense option" },
    { name: "Chicken Broth", category: "Real Food", carbsG: 2, sodiumMg: 700, calories: 15, serving: "1 cup", notes: "Warm sodium boost overnight" },
    { name: "Coffee", category: "Supplement", carbsG: 0, sodiumMg: 5, calories: 5, serving: "1 cup", notes: "Caffeinated, use sparingly" },
    { name: "Caffeine Tablet", category: "Supplement", carbsG: 0, sodiumMg: 0, calories: 0, serving: "1 tablet (100mg)", notes: "For late-night laps" },
  ];
}

function clockTimeAt(hour: number) {
  const start = new Date(RACE_DATE);
  const t = new Date(start.getTime() + hour * 60 * 60 * 1000);
  return t.toISOString().slice(11, 16);
}

function defaultFuelingPlan(itemIds: number[]) {
  // indices into itemIds (0-based), mirroring the order items were inserted in
  const itemIndex = [0, 1, 2, 3, 0, 4, 5, 1, 6, 0, 7, 3];
  const plan = [];
  for (let i = 0; i < 12; i++) {
    const raceHour = i * 2;
    plan.push({
      raceHour,
      clockTime: clockTimeAt(raceHour),
      fuelingItemId: itemIds[itemIndex[i]],
      quantity: raceHour % 6 === 0 ? 2 : 1,
      waterMl: raceHour % 4 === 0 ? 600 : 400,
      notes: null,
    });
  }
  return plan;
}

export async function ensureSeeded() {
  const existing = await db.select({ id: profile.id }).from(profile).limit(1);
  if (existing.length > 0) return;
  await seedDefaults();
}

export async function seedDefaults() {
  await db.insert(profile).values(defaultProfile()).onConflictDoNothing();
  await db.insert(hrZones).values(defaultZones()).onConflictDoNothing();
  await db.insert(planWeeks).values(defaultPlanWeeks()).onConflictDoNothing();
  const insertedItems = await db.insert(fuelingItems).values(defaultFuelingItems()).returning({ id: fuelingItems.id });
  await db.insert(fuelingPlan).values(defaultFuelingPlan(insertedItems.map((row) => row.id)));
}

export async function reseedDefaults(wipeWorkouts: boolean) {
  await db.delete(fuelingPlan);
  await db.delete(fuelingItems);
  await db.delete(planWeeks);
  await db.delete(hrZones);
  await db.delete(profile);
  await db.delete(metrics);
  if (wipeWorkouts) {
    await db.delete(workouts);
  }
  await seedDefaults();
}
