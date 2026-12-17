"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { makeRecallCards, MAX_NOTES, type RecallCard } from "@/lib/demo/practice";
import { gradeSampleAnswer } from "@/lib/demo/grade";

const example = "Photosynthesis is the process plants use to convert light into chemical energy. Chlorophyll is the green pigment that absorbs light. Oxygen is released when water molecules split during the light reactions.";

export function Practice() {
  const [notes, setNotes] = useState("");
  const [cards, setCards] = useState<RecallCard[]>([]);
  const [missed, setMissed] = useState<RecallCard[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const card = cards[index];

  function resetRound(next: RecallCard[]) {
    setCards(next);
    setMissed([]);
    setIndex(0);
    setChecked(null);
    setAnswer("");
    setError("");
    heading.current?.focus();
  }

  function start() {
    const next = makeRecallCards(notes);
    if (!next.length) {
      setError("Use a few complete English sentences with at least five words each. Skip headings, email addresses and links.");
      return;
    }
    resetRound(next);
  }

  function advance() {
    if (checked === null) {
      if (!answer.trim()) return;
      const correct = gradeSampleAnswer(answer, card.answer);
      setChecked(correct);
      if (!correct) setMissed([...missed, card]);
      return;
    }
    setIndex(index + 1);
    setAnswer("");
    setChecked(null);
    heading.current?.focus();
  }

  return (
    <main className="demo-reader min-h-screen bg-white text-neutral-900">
      <div className="mx-auto max-w-2xl px-5 pb-20">
        <nav className="mb-10 flex items-center justify-between border-b border-neutral-200 py-5 text-sm font-semibold">
          <Link href="/" className="inline-flex items-center gap-2 hover:underline">
            <ArrowLeft size={16} /> PDF to Lesson
          </Link>
          {cards.length > 0 && (
            <button className="underline" onClick={() => resetRound([])}>Edit text</button>
          )}
        </nav>
        <p className="mb-3 text-sm font-bold text-correct-fg">Local practice · No AI calls</p>
        <h1 ref={heading} tabIndex={-1} className="mb-5 text-3xl font-bold tracking-tight outline-none sm:text-4xl">
          {!cards.length ? "Turn a passage into a quiz" : card
            ? `Question ${index + 1} of ${cards.length}`
            : `${cards.length - missed.length} of ${cards.length} correct`}
        </h1>

        {!cards.length ? (
          <form onSubmit={(event) => { event.preventDefault(); start(); }}>
            <p className="mb-6 text-lg text-neutral-700">
              Copy a paragraph from an English PDF. This tool hides one word in up to five sentences.
              Your passage stays in this tab and disappears on reload.
            </p>
            <label htmlFor="notes" className="block font-bold">Your passage</label>
            <textarea
              id="notes"
              className="mt-2 w-full rounded-2xl border border-neutral-300 p-4 text-base"
              value={notes}
              rows={8}
              maxLength={MAX_NOTES}
              autoComplete="off"
              spellCheck={false}
              placeholder="Paste a few sentences here…"
              onChange={(event) => { setNotes(event.target.value); setError(""); }}
            />
            <div className="mb-6 flex justify-between text-sm">
              {!notes ? (
                <button type="button" className="underline" onClick={() => { setNotes(example); setError(""); }}>
                  Use an example
                </button>
              ) : (
                <button type="button" className="underline" onClick={() => { setNotes(""); setError(""); }}>
                  Clear text
                </button>
              )}
              <span>{notes.length} / {MAX_NOTES}</span>
            </div>
            {error && <p role="alert" className="mb-4 text-incorrect-fg">{error}</p>}
            <Button type="submit" size="lg" disabled={!notes.trim()}>
              Make a quiz <ArrowRight size={18} />
            </Button>
          </form>
        ) : card ? (
          <form onSubmit={(event) => { event.preventDefault(); advance(); }}>
            <p className="mb-5 text-xl leading-relaxed [overflow-wrap:anywhere]">{card.prompt}</p>
            <label htmlFor="answer" className="block font-semibold">Missing word</label>
            <input
              key={index}
              id="answer"
              autoComplete="off"
              spellCheck={false}
              className="mt-2 mb-4 w-full rounded-xl border border-neutral-300 p-4 text-lg"
              value={answer}
              maxLength={80}
              disabled={checked !== null}
              onChange={(event) => setAnswer(event.target.value)}
            />
            {checked !== null && (
              <div role="status" className={`mb-5 rounded-xl p-4 [overflow-wrap:anywhere] ${checked ? "bg-correct-bg text-correct-fg" : "bg-incorrect-bg text-incorrect-fg"}`}>
                <p className="mb-2 font-bold">{checked ? "Correct" : `The missing word was “${card.answer}”.`}</p>
                <p>{card.sentence}</p>
              </div>
            )}
            <Button type="submit" size="lg" disabled={!answer.trim()}>
              {checked === null ? "Check answer" : index + 1 === cards.length ? "See score" : "Next question"}
            </Button>
          </form>
        ) : (
          <>
            <p className="mb-5 text-lg text-neutral-700">
              {missed.length ? "Review the original sentences, then retry the ones you missed." : "You recalled every missing word in this round."}
            </p>
            <ol className="mb-6 space-y-3">
              {missed.map((item) => (
                <li key={item.sentence} className="rounded-xl bg-neutral-100 p-4 [overflow-wrap:anywhere]">
                  <strong>{item.answer}</strong>
                  <p>{item.sentence}</p>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              {missed.length > 0 && (
                <Button onClick={() => resetRound(missed)}><RotateCcw size={16} /> Retry missed</Button>
              )}
              <Button variant="outline" onClick={() => { setNotes(""); resetRound([]); }}>New passage</Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
