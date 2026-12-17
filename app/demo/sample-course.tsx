"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { LessonScreen } from "@/app/components/lesson-screen";
import { ModuleCompleteScreen } from "@/app/components/module-complete-screen";
import { useCourseNavigation, type Course } from "@/app/hooks/use-course-navigation";
import { getCourseProgress, updateCourseProgress } from "@/lib/course-progress";
import { bookmarkFor, parseLessonBookmark, type LessonBookmark } from "@/lib/demo/bookmark";
import { gradeSampleAnswer } from "@/lib/demo/grade";
import sample from "@/lib/demo/composer2-course.json";

const course = sample as unknown as Course;
const progressId = "demo:composer2:v1";
const lessonCounts = course.modules.map((mod) => mod.lessons.filter((l) => l.success).length);
const totalLessons = lessonCounts.reduce((sum, count) => sum + count, 0);

const progressEvent = "composer2-demo-progress";
const bookmarkKey = (i: number) => `${progressId}:module:${i}`;

function watchProgress(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(progressEvent, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(progressEvent, refresh);
  };
}

function readBookmark(index: number): LessonBookmark | null {
  try {
    return parseLessonBookmark(localStorage.getItem(bookmarkKey(index)), lessonCounts[index]);
  } catch {
    return null;
  }
}

function bookmarkSnapshot(): string {
  return JSON.stringify(course.modules.map((_, i) => readBookmark(i)));
}

function writeBookmark(index: number, mark: LessonBookmark | null): boolean {
  try {
    if (!mark) {
      localStorage.removeItem(bookmarkKey(index));
    } else if ((readBookmark(index)?.nextLesson ?? 0) <= mark.nextLesson) {
      // A slower tab should not move a learner's checkpoint backwards.
      localStorage.setItem(bookmarkKey(index), JSON.stringify(mark));
    }
    window.dispatchEvent(new Event(progressEvent));
    return true;
  } catch {
    return false;
  }
}

// A primitive snapshot remains stable between reads and can be server-rendered.
function progressSnapshot() {
  const saved = getCourseProgress(progressId)?.completedModules;
  return course.modules.map((_, i) => Array.isArray(saved) && saved.includes(i) ? "1" : "0").join("");
}

export function SampleCourse() {
  const [attempt, setAttempt] = useState<{ index: number; resume: LessonBookmark | null } | null>(null);
  const [sessionDone, setSessionDone] = useState<number[]>([]);
  const [memory, setMemory] = useState<Record<number, LessonBookmark | null>>({});
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const saved = useSyncExternalStore(watchProgress, progressSnapshot, () => "");
  const snapshot = useSyncExternalStore(watchProgress, bookmarkSnapshot, () => "[]");
  const bookmarks = JSON.parse(snapshot) as (LessonBookmark | null)[];
  const completed = course.modules.flatMap((_, i) => sessionDone.includes(i) || saved[i] === "1" ? [i] : []);
  const moduleIndex = attempt?.index ?? null;
  const content = useRef<HTMLElement>(null);

  function refresh() {
    content.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function saveBookmark(index: number, mark: LessonBookmark | null) {
    if (!writeBookmark(index, mark)) {
      setStorageUnavailable(true);
      setMemory(previous => ({ ...previous, [index]: mark }));
    } else if (Object.hasOwn(memory, index)) {
      setMemory(previous => {
        const next = { ...previous };
        delete next[index];
        return next;
      });
    }
  }

  function moduleBookmark(index: number) {
    if (completed.includes(index)) return null;
    return Object.hasOwn(memory, index) ? memory[index] : bookmarks[index] ?? null;
  }

  function select(index: number | null, restart = false) {
    if (index === null) setAttempt(null);
    else {
      if (restart) saveBookmark(index, null);
      setAttempt({ index, resume: restart ? null : moduleBookmark(index) });
    }
    refresh();
  }

  function finish(index: number, done: number[]) {
    const allDone = [...new Set([...completed, ...done])];
    setSessionDone(allDone);
    if (!updateCourseProgress(progressId, allDone)) setStorageUnavailable(true);
    saveBookmark(index, null);
  }

  return (
    <main ref={content} tabIndex={-1} className="demo-reader min-h-screen bg-white text-neutral-900 outline-none">
      <div className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
        <nav aria-label="Demo course" className="mb-10 flex items-center justify-between border-b border-neutral-200 py-5 text-sm font-semibold">
          {moduleIndex === null ? (
            <Link href="/" className="inline-flex items-center gap-2 hover:underline">
              <ArrowLeft size={16} /> PDF to Lesson
            </Link>
          ) : (
            <button onClick={() => select(null)} className="inline-flex items-center gap-2 hover:underline">
              <ArrowLeft size={16} /> All modules
            </button>
          )}
          <span className="text-neutral-500">Sample course</span>
        </nav>
        {storageUnavailable && (
          <p className="mb-5 rounded-lg bg-warning-bg p-3 text-sm text-warning-fg" role="status">
            Browser storage is unavailable. Progress still works for this visit, but may be lost on refresh.
          </p>
        )}
        {!attempt ? (
          <>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{course.title}</h1>
            <p className="mt-4 text-lg text-neutral-700">
              Follow an AI coding model from its first training steps to evaluation.
              Try {totalLessons} short lessons with instant feedback. No upload or account needed.
            </p>
            <div className="mt-8 mb-4 flex items-center justify-between text-sm font-semibold">
              <h2>Choose a module</h2>
              <span aria-live="polite">{completed.length} of {course.modules.length} complete</span>
            </div>
            <ol className="space-y-3">
              {course.modules.map((mod, index) => {
                const done = completed.includes(index);
                const resume = moduleBookmark(index);
                return (
                  <li key={mod.title}>
                    <button
                      className="flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-neutral-200 p-4 text-left transition-colors hover:border-neutral-500 hover:bg-neutral-50 sm:p-5"
                      onClick={() => select(index)}
                    >
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full font-bold ${done ? "bg-correct-bg text-correct-fg" : "bg-neutral-100"}`}>
                        {done ? <Check aria-hidden size={18} /> : index + 1}
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm text-neutral-600">
                          Module {index + 1} · {lessonCounts[index]} lessons{done && " · Completed"}
                          {resume && ` · Resume lesson ${resume.nextLesson + 1}`}
                        </span>
                        <span className="block text-base leading-snug font-bold sm:text-lg">{mod.title}</span>
                      </span>
                      <ArrowRight aria-hidden size={18} className="shrink-0" />
                    </button>
                    {resume && (
                      <button
                        className="ml-4 mt-2 mb-1 px-2 py-1 text-sm underline"
                        onClick={() => select(index, true)}
                        aria-label={`Start module ${index + 1} over`}
                      >
                        Start over
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 text-sm text-neutral-600">
              After you continue past a checked question, this browser remembers the next lesson and score.
              Your answers aren’t saved. Completed modules can be replayed from the beginning.
            </p>
          </>
        ) : (
          <SampleModule
            key={attempt.index}
            index={attempt.index}
            resume={attempt.resume}
            completed={completed}
            bookmark={saveBookmark}
            finish={finish}
            select={select}
          />
        )}
      </div>
    </main>
  );
}

function SampleModule({ index, resume, completed, bookmark, finish, select }: {
  index: number;
  resume: LessonBookmark | null;
  completed: number[];
  bookmark: (index: number, mark: LessonBookmark) => void;
  finish: (index: number, done: number[]) => void;
  select: (index: number | null) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const nav = useCourseNavigation(course, {
    initialModuleIndex: index,
    initialCompletedModules: completed,
    initialLessonIndex: resume?.nextLesson,
    initialStep: resume ? "content" : "module-intro",
    initialScore: resume ? { correct: resume.correct, total: resume.nextLesson, elapsedMs: resume.elapsedMs } : undefined,
    gradeSample: gradeSampleAnswer,
    onModuleComplete: (_, done) => finish(index, done),
    onNavigate: ({ step, lessonIndex }): void => {
      if (step === "content" && lessonIndex > 0 &&
          !completed.includes(index) && nav.moduleStats.total === lessonIndex) {
        bookmark(index, bookmarkFor(lessonIndex, nav.moduleStats.correct, nav.moduleStats.startTime));
      }
      if (step !== "answer") {
        section.current?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
    },
  });

  const lesson = nav.currentLesson.data;
  const displayLesson = lesson.questionType === "short-answer" && nav.answerResult
    ? { ...lesson, gradingResult: {
        isCorrect: nav.answerResult.isCorrect,
        gradedAt: new Date(nav.answerResult.id).toISOString(),
      } }
    : lesson;

  return (
    <section ref={section} tabIndex={-1} className="outline-none">
      {nav.step === "module-complete" ? (
        <ModuleCompleteScreen
          moduleIndex={index}
          moduleTitle={nav.currentModule.title}
          moduleStats={nav.moduleStats}
          successfulLessons={nav.successfulLessons}
          hasNextModule={index + 1 < course.modules.length}
          onContinue={() => select(index + 1)}
          onBackToModules={() => select(null)}
        />
      ) : (
        <>
          {nav.step !== "module-intro" && (
            <p aria-live="polite" className="mb-4 text-sm font-semibold text-neutral-600">
              Module {index + 1} · Lesson {nav.lessonIndex + 1} of {nav.successfulLessons.length}
            </p>
          )}
          {nav.step === "question" && lesson.questionType === "short-answer" && (
            <p className="mb-4 rounded-lg bg-info-bg p-3 text-sm text-info-fg">
              Use the exact name or number in the lesson. Capitalization does not matter.
            </p>
          )}
          <LessonScreen
            step={nav.step}
            moduleIndex={index}
            moduleTitle={nav.currentModule.title}
            lessonData={displayLesson}
            successfulLessonsCount={nav.successfulLessons.length}
            userAnswer={nav.userAnswer}
            showResult={nav.showResult}
            answerResult={nav.answerResult}
            onAnswerChange={nav.setUserAnswer}
            canContinue={nav.canContinue()}
            onContinue={nav.handleContinue}
            getButtonText={nav.getButtonText}
            showDebug={false}
          />
        </>
      )}
    </section>
  );
}
