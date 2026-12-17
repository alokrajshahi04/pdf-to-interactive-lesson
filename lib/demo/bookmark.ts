export type LessonBookmark = {
  nextLesson: number;
  correct: number;
  elapsedMs: number;
};

const maxElapsedMs = 24 * 60 * 60 * 1000;

// Only summaries of completed questions are saved. No answer text or choices.
export function parseLessonBookmark(raw: string | null, lessonCount: number): LessonBookmark | null {
  if (!raw || raw.length > 160) return null;
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" ||
        !Number.isInteger(value.nextLesson) || value.nextLesson < 1 || value.nextLesson >= lessonCount ||
        !Number.isInteger(value.correct) || value.correct < 0 || value.correct > value.nextLesson ||
        !Number.isInteger(value.elapsedMs) || value.elapsedMs < 0 || value.elapsedMs > maxElapsedMs) return null;
    const { nextLesson, correct, elapsedMs } = value;
    return { nextLesson, correct, elapsedMs };
  } catch {
    return null;
  }
}

export function bookmarkFor(nextLesson: number, correct: number, startTime: number): LessonBookmark {
  return { nextLesson, correct, elapsedMs: Math.min(maxElapsedMs, Math.max(0, Date.now() - startTime)) };
}
