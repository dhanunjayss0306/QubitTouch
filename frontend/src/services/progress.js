import { progressKey, read, write } from "./storage.js";

export const emptyProgress = () => ({
  completedModules: [],
  moduleScores: {},
  skills: {}, // competency id -> 0..100
  assessment: null, // { goal, answers, takenAt }
  roadmap: [], // module ids in recommended order
  puzzlesSolved: [],
  challengesPassed: [],
  raceRuns: 0,
  puzzleStars: {},
  challengeStars: {},
  raceBets: { played: 0, won: 0 },
  gateUsage: {},
  activity: [], // { type, detail, at } newest last, capped
  createdAt: new Date().toISOString(),
});

export function loadProgress(email) {
  const saved = read(progressKey(email), {});
  const progress = {
    ...emptyProgress(),
    ...(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {}),
  };
  for (const key of [
    "completedModules",
    "puzzlesSolved",
    "challengesPassed",
    "roadmap",
    "activity",
  ]) {
    if (!Array.isArray(progress[key])) progress[key] = [];
  }
  for (const key of ["moduleScores", "skills", "gateUsage"]) {
    if (!progress[key] || typeof progress[key] !== "object" || Array.isArray(progress[key])) {
      progress[key] = {};
    }
  }
  if (!Number.isFinite(progress.raceRuns) || progress.raceRuns < 0) {
    progress.raceRuns = 0;
  }
  return progress;
}

export function saveProgress(email, progress) {
  write(progressKey(email), progress);
}

