// The order of steps in a lesson. Learners predict before they see the answer.

const steps = ['Problem', 'Predict', 'Watch it run', 'The rule', 'Break it', 'Change it', 'Check'];
/** A project has its own checkpoints between these two. */
const projectSteps = ['Problem', 'Check'];

/** Throws when a lesson leaves out a step or changes the order. Extra headings are allowed. */
export function checkSteps(id: string, headings: string[], lesson: { kind: string }) {
  const required = lesson.kind === 'project' ? projectSteps
    : lesson.kind === 'code' ? steps.filter((s) => s !== 'Watch it run')
    : steps;
  const missing = required.filter((s) => !headings.includes(s));
  if (missing.length) throw new Error(`Lesson ${id} has no "## ${missing.join('" or "## ')}"`);
  const found = headings.filter((h) => required.includes(h));
  if (found.join() !== required.join()) throw new Error(`Lesson ${id} must have its steps in this order: ${required.join(', ')}`);
}
