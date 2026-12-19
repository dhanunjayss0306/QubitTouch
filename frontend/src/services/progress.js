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

export function loadUsers() {
  return read(USERS_KEY, []);
}

export function loadProgress(email) {
  return { ...emptyProgress(), ...read(progressKey(email), {}) };
}

export function saveProgress(email, progress) {
  write(progressKey(email), progress);
}

