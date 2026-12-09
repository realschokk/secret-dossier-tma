import React from 'react';
import { hapticImpact } from '../../utils/telegram';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function CipherRound({ round, outcome, eliminatedIds, onAnswer }) {
  const locked = Boolean(outcome);

  function handleSelect(opt) {
    if (locked) return;
    hapticImpact('medium');

    const isCorrect = opt.id === round.correctOptionId;
    const reactionText =
      round.reactions?.[opt.id] ||
      (isCorrect ? 'Шифр взломан идеально!' : 'Не та расшифровка — смотри ключ!');

    onAnswer({
      isCorrect,
      selectedKey: opt.id,
      reactionText,
      stampLabel: isCorrect ? 'ШИФР ВЗЛОМАН!' : 'ОШИБКА ДЕШИФРОВКИ!',
      earnedPoints: isCorrect ? round.points : 0,
    });
  }

  return (
    <div>
      <div className="cipher-strip">
        <div className="cipher-strip-label">ПЕРЕХВАЧЕННЫЙ КОД</div>
        <div className="cipher-emojis" aria-label={round.cipherText}>
          {round.cipherEmojis.map((emoji, idx) => (
            <React.Fragment key={idx}>
              <span className="cipher-tile">{emoji}</span>
              {idx < round.cipherEmojis.length - 1 && <span className="cipher-plus">+</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="options-list">
        {round.options.map((opt, idx) => {
          const isEliminated = !locked && eliminatedIds?.includes(opt.id);
          const isSelected = outcome?.selectedKey === opt.id;
          const isTrue = opt.id === round.correctOptionId;

          let cls = 'option-btn';
          if (isEliminated) cls += ' is-eliminated';
          if (locked) {
            if (isTrue) cls += ' is-correct';
            else if (isSelected && !isTrue) cls += ' is-wrong';
          }

          return (
            <button
              key={opt.id}
              type="button"
              className={cls}
              disabled={locked || isEliminated}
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
