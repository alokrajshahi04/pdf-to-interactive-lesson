// These sample questions ask for short names or a single percentage.
// Do not use this exact-match grader for generated, open-ended questions.
export function gradeSampleAnswer(input: string, answer: string): boolean {
  const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
  const expected = normalize(answer);
  const actual = normalize(input);
  if (!expected || !actual) return false;
  if (/^\d+(?:\.\d+)?%$/.test(expected)) {
    return actual.replace(/\s*%$/, "") === expected.slice(0, -1);
  }
  return actual === expected;
}
