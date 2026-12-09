import React from 'react';
import { HeartIcon, SoundOffIcon, SoundOnIcon } from './Icons';

export default function DossierHUD({
  caseCode,
  hearts,
  maxHearts,
  heartPulseKey,
  score,
  streak,
  muted,
  onToggleSound,
  rounds,
  currentIndex,
  results,
  showProgress,
  secondChanceUsed,
}) {
  return (
    <>
      <header className="hud-bar">
        <div className="hud-left">
          <span className="hud-case-tag">{caseCode}</span>
          <div className="hud-hearts" aria-label={`Жизни: ${hearts} из ${maxHearts}`}>
            {Array.from({ length: maxHearts }).map((_, idx) => {
              const isFilled = idx < hearts;
              return (
                <span
                  key={`${idx}-${isFilled ? 'on' : heartPulseKey}`}
                  className={`heart-pip ${isFilled ? '' : 'lost'} ${!isFilled && idx === hearts ? 'pulse' : ''}`}
                >
                  <HeartIcon filled={isFilled} size={17} />
                </span>
              );
            })}
            {secondChanceUsed && (
              <span className="streak-chip" style={{ background: 'rgba(245,158,11,0.2)', color: '#fcd34d', borderColor: 'rgba(245,158,11,0.4)' }}>
                2-й шанс
              </span>
            )}
          </div>
        </div>

        <div className="hud-right">
          <div className="hud-score">
            {streak >= 2 && <span className="streak-chip">x{streak}</span>}
            <span>{score} оп.</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSound}
            aria-label={muted ? 'Включить звук' : 'Выключить звук'}
            title={muted ? 'Включить звук' : 'Выключить звук'}
          >
            {muted ? <SoundOffIcon /> : <SoundOnIcon />}
          </button>
        </div>
      </header>

      {showProgress && (
        <div className="progress-track" aria-label="Прогресс расследования">
          {rounds.map((round, idx) => {
            const res = results[idx];
            let cls = 'progress-segment';
            if (res) {
              cls += res.isCorrect ? ' done-ok' : ' done-miss';
            } else if (idx === currentIndex) {
              cls += ' active';
            }
            return <div key={round.id} className={cls} />;
          })}
        </div>
      )}
    </>
  );
}
