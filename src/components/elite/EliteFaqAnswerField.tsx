"use client";

import { useState } from "react";
export function EliteFaqAnswerField({ initial }: { initial: string }) {
  const [answer, setAnswer] = useState(initial);
  return <label className="grid gap-1">
    <span>Resposta · {Array.from(answer).length}/600</span>
    <textarea className="border border-white/15 bg-transparent p-2" name="answer" value={answer}
      maxLength={600} onChange={(event) => setAnswer(event.target.value)} required rows={5} />
  </label>;
}
