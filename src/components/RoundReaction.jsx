import React from 'react';

export default function RoundReaction({ outcome, isLast, onNext }) {
  if (!outcome) return null;

  const { isCorrect, isClose, stampLabel, reactionText, earnedPoints } = outcome;
  const panelClass = isCorrect ? 'is-correct' : 'is-wrong';
  const stampClass = isCorrect
    ? isClose
      ? 'stamp-badge stamp-badge--amber stamp-slam'
      : 'stamp-badge stamp-badge--emerald stamp-slam'
    : 'stamp-badge stamp-slam';

  return (
    <div className={`reaction-panel ${panelClass}`}>
      <div className="reaction-header">
        <span className={stampClass}>{stampLabel}</span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            fontWeight: 700,
            color: earnedPoints > 0 ? 'var(--emerald)' : 'var(--ink-muted)',
          }}
        >
          {earnedPoints > 0 ? `+${earnedPoints} оп.` : '0 оп.'}
        </span>
      </div>

      <p className="reaction-text">{reactionText}</p>

      <button type="button" className="btn btn-primary" onClick={onNext}>
        {isLast ? 'Открыть финальное досье →' : 'Следующая улика →'}
      </button>
    </div>
  );
}
