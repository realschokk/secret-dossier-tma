import React, { useState } from 'react';
import { CopyIcon, TelegramIcon } from './Icons';
import { playClick, playVictory } from '../utils/sound';
import { copyToClipboard, hapticNotification, sendToTelegram } from '../utils/telegram';

export default function RevengeScreen({
  config,
  revengeConfig,
  agentName,
  accuracyPercent,
  score,
  onBack,
  onNotify,
}) {
  const [idealDate, setIdealDate] = useState('');
  const [secretFact, setSecretFact] = useState('');
  const [selectedPrize, setSelectedPrize] = useState(revengeConfig.prizeOptions[0] || '');
  const [questionForMe, setQuestionForMe] = useState('');

  function buildReportText() {
    return [
      `🕵️‍♀️ ОТВЕТНОЕ ДОСЬЕ (РЕВАНШ)`,
      `Агент: ${agentName}`,
      `Результат игры: ${accuracyPercent}% (${score} оп.)`,
      '',
      `1️⃣ Идеальное свидание: ${idealDate.trim() || '—'}`,
      `2️⃣ Секретный факт обо мне: ${secretFact.trim() || '—'}`,
      `3️⃣ Выбранный приз: ${selectedPrize || '—'}`,
      `4️⃣ Вопрос тебе: ${questionForMe.trim() || '—'}`,
    ].join('\n');
  }

  function hasAnyInput() {
    return Boolean(idealDate.trim() || secretFact.trim() || questionForMe.trim());
  }

  async function handleSend() {
    if (!hasAnyInput()) {
      hapticNotification('warning');
      onNotify('Заполни хотя бы одно текстовое поле — мне же интересно!');
      return;
    }

    playVictory();
    hapticNotification('success');
    const report = buildReportText();
    const res = await sendToTelegram(config.telegramUsername, report);

    if (res.needsUsername) {
      onNotify(
        res.copied
          ? 'Досье скопировано в буфер! Укажи telegramUsername в data.js для прямой отправки.'
          : 'Укажи telegramUsername в data.js, чтобы открывалась личка.'
      );
    } else {
      onNotify('Открываю чат в Telegram с готовым ответом!');
    }
  }

  async function handleCopy() {
    playClick();
    const ok = await copyToClipboard(buildReportText());
    onNotify(ok ? 'Ответное досье скопировано!' : 'Не удалось скопировать текст');
  }

  return (
    <div className="folder-wrapper">
      <div className="folder-tab folder-tab--trap">
        <span>{revengeConfig.badge}</span>
      </div>

      <section className="dossier-card dossier-card--trap">
        <div className="paperclip-mark" aria-hidden="true" />

        <div className="meta-row">
          <span>ОТВЕТНЫЙ ДОПРОС</span>
          <span>ДЛЯ: {config.authorAlias.toUpperCase()}</span>
        </div>

        <h2 className="dossier-title">{revengeConfig.title}</h2>
        <p className="dossier-subtitle">{revengeConfig.subtitle}</p>

        <div className="revenge-field">
          <label className="revenge-label" htmlFor="rev-date">
            1. Твоё идеальное свидание в 3 словах (или короткой фразе)
          </label>
          <input
            id="rev-date"
            type="text"
            className="revenge-input"
            placeholder="Например: ночной город, кофе и смех"
            value={idealDate}
            onChange={(e) => setIdealDate(e.target.value)}
          />
        </div>

        <div className="revenge-field">
          <label className="revenge-label" htmlFor="rev-fact">
            2. Один неожиданный факт о тебе, который я точно не знаю
          </label>
          <textarea
            id="rev-fact"
            className="revenge-textarea"
            placeholder="Удиви меня чем-нибудь секретным..."
            value={secretFact}
            onChange={(e) => setSecretFact(e.target.value)}
          />
        </div>

        <div className="revenge-field">
          <span className="revenge-label">3. Какой формат встречи заберём следующим?</span>
          <div className="chip-group">
            {revengeConfig.prizeOptions.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip-btn ${selectedPrize === option ? 'selected' : ''}`}
                onClick={() => {
                  playClick();
                  setSelectedPrize(option);
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="revenge-field">
          <label className="revenge-label" htmlFor="rev-question">
            4. Твой встречный вопрос ко мне (обещаю ответить честно!)
          </label>
          <input
            id="rev-question"
            type="text"
            className="revenge-input"
            placeholder="Спрашивай что угодно..."
            value={questionForMe}
            onChange={(e) => setQuestionForMe(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
          <button type="button" className="btn btn-tg" onClick={handleSend}>
            <TelegramIcon />
            Отправить досье в Telegram
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopy}>
              <CopyIcon />
              Скопировать
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
              ← К итогам
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
