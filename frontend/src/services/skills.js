import { MODULES } from "../data/curriculum.js";
import { QUESTIONS } from "../data/assessment.js";

// Skills are always recomputed from source data, never adjusted by
// deltas, so undoing a module cannot erase assessment/confidence points.
export function recomputeSkills(progress) {
  const skills = {};
  const raise = (id, value) => {
    skills[id] = Math.max(skills[id] || 0, Math.min(100, value));
  };
  if (progress.assessment?.answers) {
    QUESTIONS.forEach(([competency, , , correct], index) => {
      raise(competency, progress.assessment.answers[index] === correct ? 70 : 20);
    });
  }
  const completedByCompetency = {};
  for (const id of progress.completedModules || []) {
    const module = MODULES.find((m) => m.id === id);
    if (module) {
      completedByCompetency[module.competency] =
        (completedByCompetency[module.competency] || 0) + 1;
    }
  }
  for (const [id, count] of Object.entries(completedByCompetency)) {
    raise(id, (skills[id] || 0) + count * 15);
  }
  for (const [moduleId, score] of Object.entries(progress.moduleScores || {})) {
    const module = MODULES.find((m) => m.id === moduleId);
    if (module) raise(module.competency, score * 20);
  }
  const puzzles = (progress.puzzlesSolved || []).length;
  if (puzzles) raise("gates", (skills.gates || 0) + puzzles * 8);
  progress.skills = skills;
  return progress;
}
