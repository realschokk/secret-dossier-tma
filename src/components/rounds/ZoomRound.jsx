import React from 'react';
import { resolveAssetUrl } from '../../utils/assets';
import { playReveal } from '../../utils/sound';
import { hapticImpact } from '../../utils/telegram';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function ZoomRound({ round, outcome, eliminatedIds, onAnswer }) {
  const locked = Boolean(outcome);
  const scale = locked ? 1 : round.zoomScale || 3.5;

  function handleSelect(opt) {
    if (locked) return;
    hapticImpact('medium');
    playReveal();

    const isCorrect = opt.id === round.correctOptionId;
    const reactionText =
      round.reactions?.[opt.id] ||
      (isCorrect ? 'Глаз-алмаз!' : 'Смотри, как выглядит кадр целиком!');

    onAnswer({
      isCorrect,
      selectedKey: opt.id,
      reactionText,
      stampLabel: isCorrect ? 'УЛИКА ОПОЗНАНА!' : 'СЛУЧАЙНЫЙ СЛЕД!',
      earnedPoints: isCorrect ? round.points : 0,
    });
  }

  return (
    <div>
      <div className="zoom-viewport">
        <img
          src={resolveAssetUrl(round.image)}
          alt="Фрагмент улики"
          className="zoom-img"
          style={{
            transformOrigin: round.zoomOrigin || '50% 50%',
            transform: `scale(${scale})`,
          }}
        />
        {!locked && <div className="zoom-crosshair" aria-hidden="true" />}
        <span className="zoom-badge">
          {locked ? 'ПОЛНЫЙ КАДР РАССЕКРЕЧЕН' : `ZOOM ×${round.zoomScale || 3.5}`}
        </span>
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
