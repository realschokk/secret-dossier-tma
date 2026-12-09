import React, { useRef, useState } from 'react';
import { playClick } from '../../utils/sound';
import { hapticImpact, hapticSelection } from '../../utils/telegram';

export default function SliderRound({ round, outcome, onAnswer }) {
  const [value, setValue] = useState(round.initialValue ?? Math.round((round.min + round.max) / 2));
  const lastHapticRef = useRef(value);
  const locked = Boolean(outcome);

  function handleChange(e) {
    if (locked) return;
    const next = Number(e.target.value);
    setValue(next);
    if (Math.abs(next - lastHapticRef.current) >= 5) {
      lastHapticRef.current = next;
      hapticSelection();
    }
  }

  function handleSubmit() {
    if (locked) return;
    playClick();
    hapticImpact('medium');

    const diff = Math.abs(value - round.correctValue);
    const isBullseye = diff <= (round.tolerance ?? 8);
    const isClose = !isBullseye && diff <= (round.closeTolerance ?? 20);
    const isCorrect = isBullseye || isClose;

    let reactionText = round.reactions?.miss || `Точный ответ: ${round.correctValue}${round.unit || ''}.`;
    let stampLabel = 'МИМО ЦЕЛИ!';
    let earnedPoints = 0;

    if (isBullseye) {
      reactionText = round.reactions?.bullseye || 'Снайперская точность!';
      stampLabel = 'В ДЕСЯТКУ!';
      earnedPoints = round.points;
    } else if (isClose) {
      reactionText = round.reactions?.close || 'Очень близко!';
      stampLabel = 'ПОЧТИ В ТОЧКУ!';
      earnedPoints = Math.round(round.points * 0.6);
    }

    onAnswer({
      isCorrect,
      isClose,
      selectedKey: String(value),
      reactionText,
      stampLabel,
      earnedPoints,
    });
  }

  return (
    <div>
      <div className="slider-box">
        <div className="slider-readout">
          <span className="slider-value">{value}</span>
          {round.unit && <span className="slider-unit">{round.unit}</span>}
        </div>

        <div className="slider-track-wrap">
          <input
            type="range"
            min={round.min}
            max={round.max}
            step={round.step || 1}
            value={value}
            disabled={locked}
            onChange={handleChange}
            className="dossier-range"
            aria-label="Выбор значения на шкале"
          />
          <div className="slider-bounds">
            <span>
              {round.min}
              {round.unit || ''}
            </span>
            <span>
              {round.max}
              {round.unit || ''}
            </span>
          </div>
        </div>

        {locked && (
          <div className="slider-target-pill">
            Истинное значение в досье: {round.correctValue}
            {round.unit || ''} (твоя ставка: {value}
            {round.unit || ''})
          </div>
        )}
      </div>

      {!locked && (
        <button type="button" className="btn btn-primary" onClick={handleSubmit}>
          Зафиксировать показание
        </button>
      )}
    </div>
  );
}
