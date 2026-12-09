import React from 'react';
import { HeartIcon } from './Icons';

export default function SecondChanceModal({ copy, enableSecondChance, onAccept, onRestart }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div style={{ marginBottom: '10px' }}>
          <span className="stamp-badge stamp-slam">{copy.badge}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', margin: '10px 0' }}>
          <HeartIcon filled={false} size={22} />
          <HeartIcon filled={false} size={22} />
          <HeartIcon filled={false} size={22} />
        </div>

        <h2 className="dossier-title" style={{ marginTop: '6px' }}>
          {copy.title}
        </h2>
        <p className="dossier-subtitle" style={{ marginBottom: '16px' }}>
          {copy.body}
        </p>

        {enableSecondChance ? (
          <button type="button" className="btn btn-crimson" onClick={onAccept}>
            {copy.button}
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onRestart}>
            Начать расследование заново
          </button>
        )}
      </div>
    </div>
  );
}
