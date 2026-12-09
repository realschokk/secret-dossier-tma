import React, { useRef, useState } from 'react';
import { CheckIcon, CloseIcon } from '../Icons';
import { playSwipe } from '../../utils/sound';
import { hapticImpact } from '../../utils/telegram';

export default function SwipeRound({ round, outcome, onAnswer }) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDir, setExitDir] = useState(null);
  const startXRef = useRef(0);
  const activePointerRef = useRef(null);

  const locked = Boolean(outcome);

  function commitChoice(choice) {
    if (locked) return;
    playSwipe();
    hapticImpact('medium');
    setExitDir(choice === 'believe' ? 1 : -1);

    const isCorrect = choice === round.correctAnswer;
    const reactionText =
      round.reactions?.[choice] ||
      (isCorrect ? 'Интуиция не подвела!' : 'А вот тут я тебя поймал!');

    onAnswer({
      isCorrect,
      selectedKey: choice,
      reactionText,
      stampLabel: isCorrect ? 'РАССЕКРЕЧЕНО!' : 'ОБМАНУЛСЯ!',
      earnedPoints: isCorrect ? round.points : 0,
    });
  }

  function handlePointerDown(e) {
    if (locked) return;
    activePointerRef.current = e.pointerId;
    startXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!isDragging || locked || activePointerRef.current !== e.pointerId) return;
    const delta = e.clientX - startXRef.current;
    setDragX(delta);
  }

  function handlePointerUp(e) {
    if (!isDragging || locked || activePointerRef.current !== e.pointerId) return;
    setIsDragging(false);
    activePointerRef.current = null;

    if (dragX > 88) {
      setDragX(0);
      commitChoice('believe');
    } else if (dragX < -88) {
      setDragX(0);
      commitChoice('lie');
    } else {
      setDragX(0);
    }
  }

  const believeOpacity = Math.min(1, Math.max(0, (dragX - 18) / 75));
  const lieOpacity = Math.min(1, Math.max(0, (-dragX - 18) / 75));

  const cardStyle = locked
    ? {
        transform: `translateX(${exitDir ? exitDir * 14 : 0}px) rotate(${exitDir ? exitDir * 2 : 0}deg)`,
        transition: 'transform 0.28s ease',
        borderColor: outcome.isCorrect ? 'var(--emerald)' : 'var(--crimson)',
      }
    : {
        transform: `translateX(${dragX}px) rotate(${dragX * 0.045}deg)`,
        transition: isDragging ? 'none' : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
      };

  return (
    <div>
      <div className="swipe-stage">
        <div className="swipe-deck-shadow" aria-hidden="true" />
        <div
          className="swipe-card"
          style={cardStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {!locked && believeOpacity > 0.05 && (
            <span className="swipe-overlay-stamp believe" style={{ opacity: believeOpacity }}>
              ВЕРЮ ✓
            </span>
          )}
          {!locked && lieOpacity > 0.05 && (
            <span className="swipe-overlay-stamp lie" style={{ opacity: lieOpacity }}>
              ВРЁШЬ ✕
            </span>
          )}

          <p className="swipe-card-quote">«{round.statement}»</p>

          <span className="swipe-hint-caption">
            {locked
              ? `Твой выбор: ${outcome.selectedKey === 'believe' ? 'ВЕРЮ' : 'ВРЁШЬ'}`
              : '← Свайпни влево (фейк) · вправо (правда) →'}
          </span>
        </div>
      </div>

      {!locked && (
        <div className="swipe-actions">
          <button type="button" className="btn btn-crimson" onClick={() => commitChoice('lie')}>
            <CloseIcon /> Врёшь
          </button>
          <button type="button" className="btn btn-emerald" onClick={() => commitChoice('believe')}>
            <CheckIcon /> Верю
          </button>
        </div>
      )}
    </div>
  );
}
