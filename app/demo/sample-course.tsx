"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { LessonScreen } from "@/app/components/lesson-screen";
import { ModuleCompleteScreen } from "@/app/components/module-complete-screen";
import { useCourseNavigation, type Course } from "@/app/hooks/use-course-navigation";
import { getCourseProgress, updateCourseProgress } from "@/lib/course-progress";
import { gradeSampleAnswer } from "@/lib/demo/grade";
import sample from "@/lib/demo/composer2-course.json";

const course = sample as unknown as Course;
const progressId = "demo:composer2:v1";
const lessonCounts = course.modules.map((mod) => mod.lessons.filter((l) => l.success).length);
const totalLessons = lessonCounts.reduce((sum, count) => sum + count, 0);

function watchProgress(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}

// A primitive snapshot remains stable between reads and can be server-rendered.
function progressSnapshot() {
  const saved = getCourseProgress(progressId)?.completedModules;
  return course.modules.map((_, i) => Array.isArray(saved) && saved.includes(i) ? "1" : "0").join("");
}

export function SampleCourse() {
  const [moduleIndex, setModuleIndex] = useState<number | null>(null);
  const [sessionDone, setSessionDone] = useState<number[]>([]);
  const saved = useSyncExternalStore(watchProgress, progressSnapshot, () => "");
  const completed = course.modules.flatMap((_, i) => sessionDone.includes(i) || saved[i] === "1" ? [i] : []);
  const content = useRef<HTMLElement>(null);

  function select(index: number | null) {
    setModuleIndex(index);
    content.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function finish(done: number[]) {
    const allDone = [...new Set([...completed, ...done])];
    setSessionDone(allDone);
    updateCourseProgress(progressId, allDone);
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
        {moduleIndex === null ? (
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
                        </span>
                        <span className="block text-base leading-snug font-bold sm:text-lg">{mod.title}</span>
                      </span>
                      <ArrowRight aria-hidden size={18} className="shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 text-sm text-neutral-600">
              Answers are checked on this device. Only completed modules are saved in this browser.
            </p>
          </>
        ) : (
          <SampleModule key={moduleIndex} index={moduleIndex} completed={completed} finish={finish} select={select} />
        )}
      </div>
    </main>
  );
}

function SampleModule({ index, completed, finish, select }: {
  index: number;
  completed: number[];
  finish: (done: number[]) => void;
  select: (index: number | null) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const nav = useCourseNavigation(course, {
    initialModuleIndex: index,
    initialCompletedModules: completed,
    gradeSample: gradeSampleAnswer,
    onModuleComplete: (_, done) => finish(done),
    onNavigate: ({ step }) => {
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
