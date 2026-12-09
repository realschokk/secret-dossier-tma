import React, { useEffect } from 'react';
import { playTrapAlert } from '../../utils/sound';
import { hapticImpact } from '../../utils/telegram';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function TrapRound({ round, outcome, onAnswer }) {
  const locked = Boolean(outcome);

  useEffect(() => {
    playTrapAlert();
  }, [round.id]);

  function isAcceptedOption(id) {
    if (Array.isArray(round.acceptOptionIds)) {
      return round.acceptOptionIds.includes(id);
    }
    return id === round.correctOptionId;
  }

  function handleSelect(opt) {
    if (locked) return;
    hapticImpact('heavy');

    const isCorrect = isAcceptedOption(opt.id);
    const reactionText =
      round.reactions?.[opt.id] ||
      (isCorrect ? 'Я ведь правда всё запоминаю!' : 'А вот тут ты меня недооценила!');

    onAnswer({
      isCorrect,
      selectedKey: opt.id,
      reactionText,
      stampLabel: isCorrect ? 'ПЕРЕХВАТ УДАЛСЯ!' : 'ПОЙМАНА НА СЛОВЕ!',
      earnedPoints: isCorrect ? round.points : 0,
    });
  }

  return (
    <div>
      <div
        style={{
          padding: '10px 12px',
          borderRadius: '10px',
          background: 'rgba(217, 119, 6, 0.14)',
          border: '1px solid rgba(217, 119, 6, 0.4)',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          fontWeight: 700,
          color: '#92400e',
          marginBottom: '12px',
        }}
      >
        ⚡ ВНЕЗАПНЫЙ ПОВОРОТ: СЕЙЧАС ВОПРОС НЕ ОБО МНЕ, А О ТЕБЕ!
      </div>

      <div className="options-list">
        {round.options.map((opt, idx) => {
          const isSelected = outcome?.selectedKey === opt.id;
          const isGood = isAcceptedOption(opt.id);

          let cls = 'option-btn';
          if (locked) {
            if (isSelected && isGood) cls += ' is-correct';
            else if (isSelected && !isGood) cls += ' is-wrong';
            else if (!isSelected && opt.id === round.correctOptionId) cls += ' is-correct';
          }

          return (
            <button
              key={opt.id}
              type="button"
              className={cls}
              disabled={locked}
              onClick={() => handleSelect(opt)}
            >
              <span className="option-key">{LETTERS[idx] || idx + 1}</span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
