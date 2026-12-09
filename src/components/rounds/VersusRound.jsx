import React from 'react';
import { resolveAssetUrl } from '../../utils/assets';
import { hapticImpact } from '../../utils/telegram';

export default function VersusRound({ round, outcome, onAnswer }) {
  const locked = Boolean(outcome);

  function handlePick(option) {
    if (locked) return;
    hapticImpact('medium');
    const isCorrect = option.id === round.correctOptionId;
    const reactionText =
      round.reactions?.[option.id] ||
      (isCorrect ? 'Точно в цель!' : 'Не угадала — смотри улику!');

    onAnswer({
      isCorrect,
      selectedKey: option.id,
      reactionText,
      stampLabel: isCorrect ? 'СОВПАДЕНИЕ!' : 'НЕ ТОТ ВАРИАНТ!',
      earnedPoints: isCorrect ? round.points : 0,
    });
  }

  return (
    <div className="versus-grid">
      {round.options.map((opt) => {
        const isSelected = outcome?.selectedKey === opt.id;
        const isTrueOption = opt.id === round.correctOptionId;

        let cls = 'polaroid-choice';
        if (locked) {
          if (isTrueOption) cls += ' is-correct';
          else if (isSelected && !isTrueOption) cls += ' is-wrong';
        }

        return (
          <button
            key={opt.id}
            type="button"
            className={cls}
            disabled={locked}
            onClick={() => handlePick(opt)}
          >
            <div className="polaroid-frame">
              <img src={resolveAssetUrl(opt.image)} alt={opt.title} loading="eager" />
            </div>
            <div className="polaroid-caption">{opt.title}</div>
            {opt.subtitle && <div className="polaroid-sub">{opt.subtitle}</div>}
          </button>
        );
      })}
    </div>
  );
}
