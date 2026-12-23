/** A step of the story: done or not is worked out from what the player did, never stored. */
export interface StepDef<Id extends string, State> {
  readonly id: Id;
  done(state: State): boolean;
}

/** The step the player is on: the first not done, in order; null once all are. */
export function currentStep<Id extends string, State>(
  steps: readonly StepDef<Id, State>[],
  state: State,
): Id | null {
  return steps.find((step) => !step.done(state))?.id ?? null;
}

/** The first entry that holds during `step`: one without steps always does. */
export function during<Step extends string, T extends { readonly steps?: readonly Step[] }>(
  entries: readonly T[],
  step: Step | null,
): T | null {
  return (
    entries.find((e) => e.steps === undefined || (step !== null && e.steps.includes(step))) ?? null
  );
}
