// In-memory trail of the last app steps, shown on the recovery screen so a
// tester can screenshot exactly where an error happened. Nothing is sent
// anywhere and nothing is stored on disk: no personal data, only step names.
const limit = 12;
const steps: string[] = [];
const started = Date.now();

export function breadcrumb(step: string) {
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  steps.push(`${seconds}s ${step.slice(0, 60)}`);
  if (steps.length > limit) steps.shift();
}

export function recentSteps() {
  return [...steps];
}
