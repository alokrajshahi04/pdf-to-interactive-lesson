// Both generated ordering formats have exactly three slots and three choices.
export function isCompleteOrder(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === 3 &&
    [0, 1, 2].every((index) => value.includes(index));
}

/** A choice can appear only once. Swap when moving between occupied slots. */
export function assignChoice(slots: number[], target: number, choice: number): number[] {
  const next = [...slots];
  const previous = choice === -1 ? -1 : slots.indexOf(choice);
  if (previous !== -1) next[previous] = slots[target];
  next[target] = choice;
  return next;
}
