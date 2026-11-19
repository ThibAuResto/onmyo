import { ACTIONS, type Action, isAction } from './actions';

/** Physical control code (e.g. `KeyboardEvent.code`) → action. */
export type ControlMapping = ReadonlyMap<string, Action>;

/**
 * Reads a mapping written as data: `{ "confirm": ["Enter", "KeyZ"], ... }`.
 * Every action must be bound, and a control may serve only one action.
 */
export function parseMapping(raw: unknown): ControlMapping {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error('Input mapping must be an object of action → controls');
  }
  const mapping = new Map<string, Action>();
  for (const [action, controls] of Object.entries(raw)) {
    if (!isAction(action)) throw new Error(`Unknown action in mapping: ${action}`);
    if (!Array.isArray(controls) || controls.length === 0) {
      throw new Error(`Action "${action}" needs a non-empty list of controls`);
    }
    for (const control of controls) {
      if (typeof control !== 'string' || control === '') {
        throw new Error(`Action "${action}" has an invalid control`);
      }
      const taken = mapping.get(control);
      if (taken === action) {
        throw new Error(`Control "${control}" is listed twice under "${action}"`);
      }
      if (taken)
        throw new Error(`Control "${control}" is bound to both "${taken}" and "${action}"`);
      mapping.set(control, action);
    }
  }
  const bound = new Set(mapping.values());
  const missing = ACTIONS.filter((action) => !bound.has(action));
  if (missing.length > 0) throw new Error(`Unbound actions: ${missing.join(', ')}`);
  return mapping;
}
