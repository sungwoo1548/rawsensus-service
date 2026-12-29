import React, { useState } from "react";
import { Lightbulb } from "lucide-react";
import Button from "../../ui/Button";
import PracticeHeading from "./PracticeHeading";

export default function WriteNote({
  draft,
  change,
  group: { traits, prompts },
}) {
  const [cue, setCue] = useState(0);
  return (
    <>
      <PracticeHeading title="내가 느낀 강도" detail={draft.condition} />
      <div className="my-sensations">
        {traits.map(([title], i) => (
          <span key={title}>
            {title}
            <b>{draft.values[i]}</b>
          </span>
        ))}
      </div>
      <label htmlFor="practice-note">나의 시식 노트</label>
      <div className="note-prompts">
        {prompts.map(([word], i) => (
          <Button
            type="button"
            key={word}
            aria-pressed={cue === i}
            onClick={() => setCue(i)}
          >
            {word}
          </Button>
        ))}
      </div>
      <p className="writing-tip" aria-live="polite">
        <Lightbulb size={17} />
        {prompts[cue][1]}
      </p>
      <textarea
        id="practice-note"
        rows={4}
        maxLength={400}
        value={draft.note}
        onChange={(e) => change({ note: e.target.value })}
        placeholder="가장 기억에 남은 순간을 내 말로 적어보세요."
      />
      <div className="note-length">
        <span>이 노트는 나만 볼 수 있어요.</span>
        <span>{draft.note.length} / 400</span>
      </div>
    </>
  );
}
