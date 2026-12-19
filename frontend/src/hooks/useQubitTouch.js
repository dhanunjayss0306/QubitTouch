import { useCallback, useEffect, useState } from "react";
import { currentUser } from "../services/auth.js";
import { loadProgress, saveProgress } from "../services/progress.js";

// One hook owns session + progress so every page reads the same state
// and every action is logged for skills, badges and admin analytics.
export function useQubitTouch() {
  const [user, setUser] = useState(currentUser);
  const [progress, setProgress] = useState(() =>
    loadProgress(currentUser()?.email),
  );

  useEffect(() => {
    setProgress(loadProgress(user?.email));
  }, [user?.email]);

  const update = useCallback(
    (mutate, event) => {
      setProgress((current) => {
        const next = mutate(structuredClone(current)) || current;
        if (event) {
          next.activity = [
            ...next.activity,
            { ...event, at: new Date().toISOString() },
          ].slice(-500);
        }
        saveProgress(user?.email, next);
        return next;
      });
    },
    [user?.email],
  );

  const logEvent = useCallback(
    (type, detail) => {
      update(
        (next) => {
          if (type === "gate") {
            next.gateUsage[detail] = (next.gateUsage[detail] || 0) + 1;
          }
          if (
            type === "challenge" &&
            !next.challengesPassed.includes(detail)
          ) {
            next.challengesPassed.push(detail);
          }
          if (type === "race") next.raceRuns += 1;
          return next;
        },
        { type, detail },
      );
    },
    [update],
  );

  return { user, setUser, progress, update, logEvent };
}
