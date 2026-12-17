import { parseLessonBookmark, bookmarkFor } from "../lib/demo/bookmark";
import assert from "node:assert/strict";
import sample from "../lib/demo/composer2-course.json";
import { makeRecallCards, MAX_NOTES } from "../lib/demo/practice";
import { isPdfBlobUrl, MAX_UPLOAD_BYTES, pdfInputError } from "../lib/pdf-input";
import { gradeSampleAnswer } from "../lib/demo/grade";
import { assignChoice, isCompleteOrder } from "../lib/order-question";

const modules = sample.modules.map((mod) => mod.lessons.filter((lesson) => lesson.success));
assert.deepEqual(modules.map((mod) => mod.length), [4, 3, 3]);
for (const { data } of modules.flat()) {
  assert.ok(data.content && data.question && data.title);
  if (data.questionType === "short-answer") {
    assert.equal(gradeSampleAnswer(String(data.answer).toUpperCase(), String(data.answer)), true);
    assert.equal(gradeSampleAnswer("", String(data.answer)), false);
  }
  if (data.questionType === "flow-diagram") assert.ok(isCompleteOrder(data.answer));
}
assert.equal(gradeSampleAnswer("  kImI  k2.5 ", "Kimi K2.5"), true);
assert.equal(gradeSampleAnswer("61.3", "61.3%"), true);
assert.equal(gradeSampleAnswer("61.3 %", "61.3%"), true);
assert.equal(gradeSampleAnswer("61.2%", "61.3%"), false);
assert.equal(gradeSampleAnswer("AdamW%", "AdamW"), false);
assert.equal(gradeSampleAnswer("Adam", "AdamW"), false);
const start = [1, 0, 2];
assert.deepEqual(assignChoice(start, 0, 0), [0, 1, 2]);
assert.deepEqual(assignChoice(start, 1, -1), [1, -1, 2]);
assert.deepEqual(assignChoice([1, -1, 2], 1, 1), [-1, 1, 2]);
assert.deepEqual(start, [1, 0, 2]);
for (const invalid of [null, [], [1, 0, -1], [1, 0, 1], [1, 0, 3], [1, 0, 2, 3]]) {
  assert.equal(isCompleteOrder(invalid), false);
}
console.log("Sample structure, local grading and order checks passed.");
const passage = "Photosynthesis is the process plants use to convert light into chemical energy. Chlorophyll is the green pigment that absorbs light. Oxygen is released when water molecules split during the light reactions.";
const cards = makeRecallCards(passage);
assert.deepEqual(cards.map((c) => c.answer), ["Photosynthesis", "Chlorophyll", "Oxygen"]);
for (const card of cards) {
  assert.ok(passage.includes(card.sentence));
  assert.equal(card.prompt.replace("_____", card.answer), card.sentence);
  assert.ok(!card.prompt.toLowerCase().includes(card.answer.toLowerCase()));
}
assert.equal(makeRecallCards(passage + " " + passage).length, 3);
assert.equal(makeRecallCards("A heading").length, 0);
assert.equal(makeRecallCards("Write to team@example.test for further information.").length, 0);
assert.equal(makeRecallCards(" ".repeat(MAX_NOTES) + passage).length, 0);
assert.equal(makeRecallCards(Array.from({ length: 9 }, (_, i) => `Subject${i} is a unique name in this sentence.`).join(" ")).length, 5);
console.log("Local practice, answer provenance, duplicate and length checks passed.");

const file = { name: "Sample.PDF", type: "application/pdf", size: MAX_UPLOAD_BYTES };
assert.equal(pdfInputError(file), null);
assert.equal(pdfInputError({ ...file, type: "" }), null);
assert.ok(pdfInputError({ ...file, size: 0 }));
assert.ok(pdfInputError({ ...file, size: MAX_UPLOAD_BYTES + 1 }));
assert.ok(pdfInputError({ ...file, type: "text/plain" }));
assert.ok(pdfInputError({ ...file, name: "report.txt" }));
assert.equal(isPdfBlobUrl("https://fixture.public.blob.vercel-storage.com/course-abc.PDF"), true);
assert.equal(isPdfBlobUrl("https://example.test/report.pdf"), false);
assert.equal(isPdfBlobUrl("no URL"), false);
assert.equal(isPdfBlobUrl(null), false);
console.log("Upload size, format and source checks passed.");

const saved = bookmarkFor(2, 1, Date.now() - 1000);
assert.ok(saved.elapsedMs >= 1000);
assert.deepEqual(parseLessonBookmark(JSON.stringify({ ...saved, studentAnswer: "ignore" }), 4), saved);
assert.equal(parseLessonBookmark(JSON.stringify(saved), 2), null);
for (const invalid of [null, "not JSON", "[]", "null", '{"nextLesson":2,"correct":3,"elapsedMs":100}',
  '{"nextLesson":2,"correct":0,"elapsedMs":-1}', '{"nextLesson":1.5,"correct":1,"elapsedMs":1}', '{'.repeat(161)]) {
  assert.equal(parseLessonBookmark(invalid, 4), null);
}
console.log("Validated sample lesson checkpoints and score limits.");
