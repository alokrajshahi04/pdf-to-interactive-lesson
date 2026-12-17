export type RecallCard = { sentence: string; prompt: string; answer: string };
export const MAX_NOTES = 6000;
const common = new Set(
  "about after before because between could during each every first from have into more most other should that their these they this those through under used using when where which while with would your".split(" ")
);

// Extractive rather than generative: each answer is one literal term in the
// source. Skipping repeated terms avoids leaking an answer elsewhere in a prompt.
export function makeRecallCards(notes: string): RecallCard[] {
  const cards: RecallCard[] = [];
  const used = new Set<string>();
  const text = notes.slice(0, MAX_NOTES).replace(/\s+/g, " ").trim();
  const segments = new Intl.Segmenter("en", { granularity: "sentence" }).segment(text);
  for (const { segment } of segments) {
    const sentence = segment.trim();
    if (sentence.length < 24 || sentence.length > 400 || /https?:\/\/|@/i.test(sentence)) continue;
    const words = [...sentence.matchAll(/[a-z][a-z0-9]*(?:-[a-z0-9]+)*/gi)];
    if (words.length < 5) continue;
    const candidates = words.filter(([word]) => {
      const key = word.toLowerCase();
      return word.length >= 4 && word.length <= 30 &&
        !common.has(key) && !used.has(key) &&
        sentence.toLowerCase().split(key).length === 2;
    });
    // Prefer the subject of a definition, then longer, more distinctive terms.
    const term = candidates.find((word) =>
      /^\s+(?:is|are|means|refers to)\s/i.test(sentence.slice(word.index + word[0].length))
    ) ?? candidates.sort((a, b) => b[0].length - a[0].length)[0];
    if (!term || cards.some((card) => card.sentence === sentence)) continue;
    const answer = term[0];
    used.add(answer.toLowerCase());
    cards.push({
      sentence,
      answer,
      prompt: sentence.slice(0, term.index) + "_____" + sentence.slice(term.index + answer.length),
    });
    if (cards.length === 5) break;
  }
  return cards;
}
