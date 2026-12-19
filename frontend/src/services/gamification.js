// XP and streak are derived from the activity log, so they can never
// drift from what the learner actually did.
const XP = {
  gate: 2, module: 50, "module-score": 10, assessment: 30,
  challenge: 40, puzzle: 40, race: 15, algorithm: 20, "race-bet": 10,
};

export function totalXp(progress) {
  return (progress.activity || []).reduce(
    (sum, event) => sum + (XP[event.type] || 5), 0,
  );
}

export function dailyStreak(progress, today = new Date()) {
  const days = new Set(
    (progress.activity || []).map((e) => (e.at || "").slice(0, 10)),
  );
  const cursor = new Date(today);
  const key = (d) => d.toISOString().slice(0, 10);
  if (!days.has(key(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(key(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function starsFor(gatesUsed, optimal, hints = 0) {
  if (gatesUsed <= optimal && hints === 0) return 3;
  if (gatesUsed <= optimal + 2 && hints <= 1) return 2;
  return 1;
}
