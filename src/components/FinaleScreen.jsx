import React, { useState } from 'react';
import { GiftIcon, RotateIcon, TelegramIcon } from './Icons';
import { playClick, playReveal } from '../utils/sound';
import { hapticImpact, hapticNotification, sendToTelegram } from '../utils/telegram';

export default function FinaleScreen({
  config,
  agentName,
  score,
  results,
  rounds,
  bestStreak,
  secondChanceUsed,
  ranks,
  prizes,
  secondChanceRankNote,
  onTriggerConfetti,
  onOpenRevenge,
  onRestart,
  onNotify,
}) {
  const [couponOpened, setCouponOpened] = useState(false);
  const [showLog, setShowLog] = useState(false);

  const correctCount = results.filter((r) => r.isCorrect).length;
  const accuracyPercent = rounds.length ? Math.round((correctCount / rounds.length) * 100) : 0;

  // Находим базовый ранг и при необходимости понижаем на 1 ступень за «Второй шанс»
  let rankIndex = ranks.findIndex((r) => accuracyPercent >= r.minPercent);
  if (rankIndex === -1) rankIndex = ranks.length - 1;
  if (secondChanceUsed && rankIndex < ranks.length - 1) {
    rankIndex += 1;
  }
  const rank = ranks[rankIndex];

  const isVipPrize = accuracyPercent >= config.prizeThresholdPercent && !secondChanceUsed;
  const prize = isVipPrize ? prizes.vip : prizes.consolation;

  function handleOpenCoupon() {
    playReveal();
    hapticNotification('success');
    setCouponOpened(true);
    onTriggerConfetti?.();
  }

  async function handleClaimPrize() {
    playClick();
    hapticImpact('medium');
    const text = [
      `🎁 Я прошла твоё «Секретное досье»!`,
      `Агент: ${agentName}`,
      `Точность: ${accuracyPercent}% (${correctCount} из ${rounds.length}), очки: ${score}`,
      `Ранг: «${rank.title}»`,
      `Забираю купон: «${prize.title}» [${prize.code}]`,
    ].join('\n');

    const res = await sendToTelegram(config.telegramUsername, text);
    if (res.needsUsername) {
      onNotify(
        res.copied
          ? 'Текст купона скопирован! Впиши telegramUsername в data.js для прямой отправки.'
          : 'Укажи свой telegramUsername в data.js для отправки в личку.'
      );
    }
  }

  return (
    <div className="folder-wrapper">
      <div className="folder-tab">
        <span>{config.caseCode}</span>
        <span>·</span>
        <span>ИТОГИ</span>
      </div>

      <section className="dossier-card">
        <div className="paperclip-mark" aria-hidden="true" />

        <div className="meta-row">
          <span>ВЕРДИКТ ПО ДЕЛУ</span>
          <span>АГЕНТ: {agentName.toUpperCase()}</span>
        </div>

        <div className="rank-banner">
          <div className="rank-label">{rank.stamp}</div>
          <h2 className="rank-title">{rank.title}</h2>
          <p className="rank-desc">{rank.description}</p>
          {secondChanceUsed && (
            <p className="rank-desc" style={{ color: '#fcd34d', marginTop: '8px', fontSize: '12px' }}>
              {secondChanceRankNote}
            </p>
          )}
        </div>

        <div className="stats-trio">
          <div className="stat-card">
            <div className="stat-val">{accuracyPercent}%</div>
            <div className="stat-lbl">Точность ({correctCount}/{rounds.length})</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">{score}</div>
            <div className="stat-lbl">Очков улик</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">x{bestStreak}</div>
            <div className="stat-lbl">Лучшая серия</div>
          </div>
        </div>

        <div className="prize-envelope">
          {!couponOpened ? (
            <>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: '#92400e', marginBottom: '8px' }}>
                СЕКРЕТНЫЙ КОНВЕРТ С ТРОФЕЕМ
              </div>
              <p className="dossier-subtitle" style={{ marginBottom: '12px', fontSize: '13px' }}>
                Внутри ждёт персональный купон по результатам твоего расследования.
              </p>
              <button type="button" className="prize-seal-btn" onClick={handleOpenCoupon}>
                <GiftIcon />
                Сорвать сургучную печать
              </button>
            </>
          ) : (
            <div className="prize-coupon-revealed">
              <span className="stamp-badge stamp-badge--amber" style={{ marginBottom: '6px' }}>
                {prize.badge}
              </span>
              <h3 className="dossier-title" style={{ fontSize: '18px', marginTop: '6px' }}>
                {prize.title}
              </h3>
              <p className="dossier-subtitle" style={{ fontSize: '13px', marginBottom: '6px' }}>
                {prize.description}
              </p>
              <div className="prize-code">{prize.code}</div>

              <button type="button" className="btn btn-tg btn-sm" onClick={handleClaimPrize}>
                <TelegramIcon />
                Забрать купон в Telegram
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            playClick();
            setShowLog((v) => !v);
          }}
          style={{ marginBottom: '10px' }}
        >
          {showLog ? 'Скрыть журнал улик ▲' : 'Показать журнал улик ▼'}
        </button>

        {showLog && (
          <div className="evidence-log">
            {rounds.map((r, idx) => {
              const res = results[idx];
              return (
                <div key={r.id} className="log-item">
                  <span>
                    {idx + 1}. {r.badge.split('·')[1]?.trim() || r.type}
                  </span>
                  <span className={`log-item-status ${res?.isCorrect ? 'ok' : 'miss'}`}>
                    {res?.isCorrect ? `+${res.earnedPoints}` : 'МИМО'}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
          <button type="button" className="btn btn-primary" onClick={onOpenRevenge}>
            🔥 Перейти к «Реваншу» →
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onRestart}>
            <RotateIcon />
            Пройти досье заново
          </button>
        </div>
      </section>
    </div>
  );
}
