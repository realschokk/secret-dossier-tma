import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APP_CONFIG,
  PRIZES,
  RANKS,
  REVENGE_CONFIG,
  ROUNDS,
  SECOND_CHANCE_COPY,
  SECOND_CHANCE_RANK_NOTE,
} from './data/data';
import {
  getSoundMuted,
  playClick,
  playCorrect,
  playHeartLost,
  playStamp,
  playVictory,
  playWrong,
  setSoundMuted,
} from './utils/sound';
import {
  hapticImpact,
  hapticNotification,
  initTelegramApp,
  sendToTelegram,
  setClosingConfirmation,
} from './utils/telegram';

import ConfettiBurst from './components/ConfettiBurst';
import DossierHUD from './components/DossierHUD';
import IntroScreen from './components/IntroScreen';
import RoundReaction from './components/RoundReaction';
import SecondChanceModal from './components/SecondChanceModal';
import FinaleScreen from './components/FinaleScreen';
import RevengeScreen from './components/RevengeScreen';
import { HelpIcon, TelegramIcon } from './components/Icons';

import SwipeRound from './components/rounds/SwipeRound';
import VersusRound from './components/rounds/VersusRound';
import ZoomRound from './components/rounds/ZoomRound';
import AudioRound from './components/rounds/AudioRound';
import CipherRound from './components/rounds/CipherRound';
import SliderRound from './components/rounds/SliderRound';
import TrapRound from './components/rounds/TrapRound';

export default function App() {
  const [tgInfo, setTgInfo] = useState({
    isTelegram: false,
    userFirstName: '',
    username: '',
    platform: 'browser',
  });

  const [stage, setStage] = useState('intro'); // 'intro' | 'playing' | 'finale' | 'revenge'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hearts, setHearts] = useState(APP_CONFIG.maxHearts);
  const [heartPulseKey, setHeartPulseKey] = useState(0);
  const [secondChanceUsed, setSecondChanceUsed] = useState(false);
  const [showSecondChanceModal, setShowSecondChanceModal] = useState(false);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [results, setResults] = useState([]);
  const [currentOutcome, setCurrentOutcome] = useState(null);

  const [hintsLeft, setHintsLeft] = useState(APP_CONFIG.freeHintsPerGame);
  const [revealedHintRoundId, setRevealedHintRoundId] = useState(null);
  const [eliminatedIds, setEliminatedIds] = useState([]);

  const [confettiKey, setConfettiKey] = useState(0);
  const [muted, setMuted] = useState(() => getSoundMuted());
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const info = initTelegramApp();
    setTgInfo(info);
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setClosingConfirmation(stage === 'playing');
  }, [stage]);

  const agentName = useMemo(() => {
    return tgInfo.userFirstName || APP_CONFIG.targetNameFallback;
  }, [tgInfo.userFirstName]);

  function notify(msg) {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
    }, 3200);
  }

  function handleToggleSound() {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) {
      playClick();
    }
  }

  function resetGame(nextStage = 'playing') {
    playClick();
    hapticImpact('light');
    setStage(nextStage);
    setCurrentIndex(0);
    setHearts(APP_CONFIG.maxHearts);
    setHeartPulseKey(0);
    setSecondChanceUsed(false);
    setShowSecondChanceModal(false);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setResults([]);
    setCurrentOutcome(null);
    setHintsLeft(APP_CONFIG.freeHintsPerGame);
    setRevealedHintRoundId(null);
    setEliminatedIds([]);
  }

  const currentRound = ROUNDS[currentIndex];
  const isLastRound = currentIndex === ROUNDS.length - 1;

  function handleAnswer(outcome) {
    if (currentOutcome) return;

    playStamp();

    let finalOutcome = outcome;

    if (outcome.isCorrect) {
      playCorrect();
      hapticNotification('success');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      const streakBonus = nextStreak >= 3 ? 20 : 0;
      const totalEarned = (outcome.earnedPoints || 0) + streakBonus;
      finalOutcome = { ...outcome, earnedPoints: totalEarned };
      setScore((prev) => prev + totalEarned);
      setConfettiKey((k) => k + 1);
    } else {
      playWrong();
      window.setTimeout(() => playHeartLost(), 160);
      hapticNotification('error');
      setStreak(0);
      setHearts((prev) => Math.max(0, prev - 1));
      setHeartPulseKey((k) => k + 1);
    }

    setCurrentOutcome(finalOutcome);
    const nextResults = [...results];
    nextResults[currentIndex] = finalOutcome;
    setResults(nextResults);
  }

  function proceedAfterReaction() {
    if (isLastRound) {
      playVictory();
      setConfettiKey((k) => k + 1);
      setStage('finale');
    } else {
      setCurrentIndex((i) => i + 1);
      setCurrentOutcome(null);
      setRevealedHintRoundId(null);
      setEliminatedIds([]);
    }
  }

  function handleNextRound() {
    playClick();
    hapticImpact('light');

    if (hearts === 0 && !secondChanceUsed) {
      setShowSecondChanceModal(true);
      return;
    }

    proceedAfterReaction();
  }

  function handleAcceptSecondChance() {
    playClick();
    hapticNotification('warning');
    setSecondChanceUsed(true);
    setHearts(1);
    setShowSecondChanceModal(false);
    proceedAfterReaction();
  }

  function handleUseArchiveHint() {
    if (!currentRound || currentOutcome) return;
    if (revealedHintRoundId === currentRound.id) return;
    if (hintsLeft <= 0) {
      notify('Подсказки из архива закончились — спроси лично в Telegram!');
      return;
    }

    playClick();
    hapticImpact('light');
    setHintsLeft((h) => h - 1);
    setRevealedHintRoundId(currentRound.id);

    // Для раундов с 4 вариантами дополнительно убираем один неверный вариант
    if (
      (currentRound.type === 'zoom' || currentRound.type === 'audio' || currentRound.type === 'cipher') &&
      Array.isArray(currentRound.options)
    ) {
      const wrongOpts = currentRound.options.filter((o) => o.id !== currentRound.correctOptionId);
      if (wrongOpts.length > 0) {
        const pick = wrongOpts[Math.floor(Math.random() * wrongOpts.length)];
        setEliminatedIds([pick.id]);
      }
    }
  }

  async function handleAskInTelegram() {
    if (!currentRound) return;
    playClick();
    hapticImpact('light');
    const shortQ = currentRound.statement || currentRound.prompt;
    const msg = `Привет! Я застряла в твоём «Секретном досье» на раунде ${currentIndex + 1}/${ROUNDS.length} («${shortQ}»). Давай подсказку! 👀`;
    const res = await sendToTelegram(APP_CONFIG.telegramUsername, msg);
    if (res.needsUsername) {
      notify(
        res.copied
          ? 'Текст вопроса скопирован! Впиши свой telegramUsername в src/data/data.js.'
          : 'Укажи telegramUsername в src/data/data.js, чтобы открывалась личка.'
      );
    }
  }

  const correctCount = results.filter((r) => r.isCorrect).length;
  const accuracyPercent = ROUNDS.length ? Math.round((correctCount / ROUNDS.length) * 100) : 0;

  function renderActiveRound() {
    if (!currentRound) return null;
    const roundProps = {
      round: currentRound,
      outcome: currentOutcome,
      eliminatedIds,
      onAnswer: handleAnswer,
    };

    switch (currentRound.type) {
      case 'swipe':
        return <SwipeRound key={currentRound.id} {...roundProps} />;
      case 'versus':
        return <VersusRound key={currentRound.id} {...roundProps} />;
      case 'zoom':
        return <ZoomRound key={currentRound.id} {...roundProps} />;
      case 'audio':
        return <AudioRound key={currentRound.id} {...roundProps} />;
      case 'cipher':
        return <CipherRound key={currentRound.id} {...roundProps} />;
      case 'slider':
        return <SliderRound key={currentRound.id} {...roundProps} />;
      case 'trap':
        return <TrapRound key={currentRound.id} {...roundProps} />;
      default:
        return null;
    }
  }

  return (
    <>
      <div className="desk-backdrop" aria-hidden="true" />
      <div className="desk-grid" aria-hidden="true" />
      <ConfettiBurst burstKey={confettiKey} />

      <main className="app-shell">
        <DossierHUD
          caseCode={APP_CONFIG.caseCode}
          hearts={hearts}
          maxHearts={APP_CONFIG.maxHearts}
          heartPulseKey={heartPulseKey}
          score={score}
          streak={streak}
          muted={muted}
          onToggleSound={handleToggleSound}
          rounds={ROUNDS}
          currentIndex={currentIndex}
          results={results}
          showProgress={stage === 'playing'}
          secondChanceUsed={secondChanceUsed}
        />

        {stage === 'intro' && (
          <IntroScreen
            config={APP_CONFIG}
            agentName={agentName}
            roundCount={ROUNDS.length}
            onStart={() => resetGame('playing')}
          />
        )}

        {stage === 'playing' && currentRound && (
          <div className="folder-wrapper">
            <div className={`folder-tab ${currentRound.isBonusTrap ? 'folder-tab--trap' : ''}`}>
              <span>УЛИКА {String(currentIndex + 1).padStart(2, '0')} / {String(ROUNDS.length).padStart(2, '0')}</span>
            </div>

            <section
              key={currentRound.id}
              className={`dossier-card ${currentRound.isBonusTrap ? 'dossier-card--trap' : ''}`}
            >
              <div className="paperclip-mark" aria-hidden="true" />

              <div className="meta-row">
                <span className="round-type-pill">{currentRound.badge}</span>
                <span>+{currentRound.points} оп.</span>
              </div>

              <h2 className="dossier-title">{currentRound.prompt}</h2>

              {renderActiveRound()}

              {revealedHintRoundId === currentRound.id && currentRound.archiveHint && !currentOutcome && (
                <div className="hint-box">
                  <strong>Подсказка из архива:</strong> {currentRound.archiveHint}
                </div>
              )}

              {currentOutcome ? (
                <RoundReaction
                  outcome={currentOutcome}
                  isLast={isLastRound}
                  onNext={handleNextRound}
                />
              ) : (
                <div className="hint-toolbar">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ flex: 1 }}
                    onClick={handleUseArchiveHint}
                    disabled={revealedHintRoundId === currentRound.id}
                  >
                    <HelpIcon />
                    Архив ({hintsLeft})
                  </button>
                  <button
                    type="button"
                    className="btn btn-tg btn-sm"
                    style={{ flex: 1 }}
                    onClick={handleAskInTelegram}
                  >
                    <TelegramIcon />
                    Спросить лично
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {stage === 'finale' && (
          <FinaleScreen
            config={APP_CONFIG}
            agentName={agentName}
            score={score}
            results={results}
            rounds={ROUNDS}
            bestStreak={bestStreak}
            secondChanceUsed={secondChanceUsed}
            ranks={RANKS}
            prizes={PRIZES}
            secondChanceRankNote={SECOND_CHANCE_RANK_NOTE}
            onTriggerConfetti={() => setConfettiKey((k) => k + 1)}
            onOpenRevenge={() => {
              playClick();
              setStage('revenge');
            }}
            onRestart={() => resetGame('playing')}
            onNotify={notify}
          />
        )}

        {stage === 'revenge' && (
          <RevengeScreen
            config={APP_CONFIG}
            revengeConfig={REVENGE_CONFIG}
            agentName={agentName}
            accuracyPercent={accuracyPercent}
            score={score}
            onBack={() => {
              playClick();
              setStage('finale');
            }}
            onNotify={notify}
          />
        )}
      </main>

      {showSecondChanceModal && (
        <SecondChanceModal
          copy={SECOND_CHANCE_COPY}
          enableSecondChance={APP_CONFIG.enableSecondChance}
          onAccept={handleAcceptSecondChance}
          onRestart={() => resetGame('playing')}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
