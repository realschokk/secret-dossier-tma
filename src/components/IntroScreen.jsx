import React from 'react';
import { SparkleIcon } from './Icons';

export default function IntroScreen({ config, agentName, roundCount, onStart }) {
  return (
    <div className="folder-wrapper">
      <div className="folder-tab">
        <span>{config.caseCode}</span>
        <span>·</span>
        <span>АРХИВ</span>
      </div>

      <section className="dossier-card">
        <div className="paperclip-mark" aria-hidden="true" />

        <div className="meta-row">
          <span>МАТЕРИАЛЫ РАССЛЕДОВАНИЯ</span>
          <span>ДОСТУП: ЛИЧНО</span>
        </div>

        <div className="intro-seal-box">
          <span className="stamp-badge stamp-slam">{config.introBadge}</span>
          <h1 className="dossier-title" style={{ fontSize: '24px', marginTop: '4px' }}>
            {config.introTitle}
          </h1>
          <p className="dossier-subtitle" style={{ marginBottom: 0 }}>
            {config.introSubtitle}
          </p>
        </div>

        <div className="dossier-cover-lines">
          <div className="cover-line">
            <span>АГЕНТ НА ЗАДАНИИ:</span>
            <span>{agentName}</span>
          </div>
          <div className="cover-line">
            <span>ОБЪЕКТ ИЗУЧЕНИЯ:</span>
            <span>{config.authorAlias}</span>
          </div>
          <div className="cover-line">
            <span>ВСЕГО УЛИК:</span>
            <span>{roundCount} РАУНДОВ</span>
          </div>
          <div className="cover-line">
            <span>УСЛОВИЕ НАГРАДЫ:</span>
            <span>ОТ {config.prizeThresholdPercent}% ТОЧНОСТИ</span>
          </div>
        </div>

        <div className="rules-pills" style={{ marginTop: '14px' }}>
          <div className="rule-mini">
            <strong>6 форматов</strong>
            Свайпы, лупа, шифр и ловушка
          </div>
          <div className="rule-mini">
            <strong>{config.maxHearts} сердечка</strong>
            Плюс 1 тайный второй шанс
          </div>
          <div className="rule-mini">
            <strong>Трофей + Реванш</strong>
            Секретный купон в конце
          </div>
        </div>

        <p className="hand-note" style={{ textAlign: 'center', margin: '0 0 14px' }}>
          P.S. Если застрянешь — можно написать мне прямо из игры ;)
        </p>

        <button type="button" className="btn btn-primary" onClick={onStart} style={{ marginTop: 'auto' }}>
          <SparkleIcon />
          Вскрыть секретное досье
        </button>
      </section>
    </div>
  );
}
