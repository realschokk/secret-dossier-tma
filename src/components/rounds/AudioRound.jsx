import React, { useEffect, useRef, useState } from 'react';
import { PauseIcon, PlayIcon } from '../Icons';
import { resolveAssetUrl } from '../../utils/assets';
import { playDemoAudioRound } from '../../utils/sound';
import { hapticImpact } from '../../utils/telegram';

const LETTERS = ['A', 'B', 'C', 'D'];
const BAR_PATTERN = [34, 62, 48, 88, 52, 74, 96, 42, 68, 84, 54, 92, 64, 46, 78, 90, 56, 70, 44, 82, 50, 38];

export default function AudioRound({ round, outcome, eliminatedIds, onAnswer }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [usingFallback, setUsingFallback] = useState(!round.audioSrc);

  const audioRef = useRef(null);
  const demoStopRef = useRef(null);

  const locked = Boolean(outcome);

  function stopPlayback() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (demoStopRef.current) {
      demoStopRef.current();
      demoStopRef.current = null;
    }
    setIsPlaying(false);
  }

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  function startDemoFallback() {
    setUsingFallback(true);
    setIsPlaying(true);
    setProgress(0);
    demoStopRef.current = playDemoAudioRound(
      round.demoPreset || 'melody',
      (p) => setProgress(p),
      () => {
        setIsPlaying(false);
        setProgress(0);
        demoStopRef.current = null;
      }
    );
  }

  function togglePlay() {
    hapticImpact('light');
    if (isPlaying) {
      stopPlayback();
      setProgress(0);
      return;
    }

    if (round.audioSrc && !usingFallback) {
      const audio = new Audio(resolveAssetUrl(round.audioSrc));
      audioRef.current = audio;

      audio.addEventListener('timeupdate', () => {
        if (audio.duration > 0) {
          setProgress(audio.currentTime / audio.duration);
        }
      });
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setProgress(0);
        audioRef.current = null;
      });
      audio.addEventListener('error', () => {
        audioRef.current = null;
        startDemoFallback();
      });

      setIsPlaying(true);
      audio.play().catch(() => {
        audioRef.current = null;
        startDemoFallback();
      });
    } else {
      startDemoFallback();
    }
  }

  function handleSelect(opt) {
    if (locked) return;
    stopPlayback();
    hapticImpact('medium');

    const isCorrect = opt.id === round.correctOptionId;
    const reactionText =
      round.reactions?.[opt.id] ||
      (isCorrect ? 'Слух у тебя идеальный!' : 'Мимо! Зато аудиозапись смешная.');

    onAnswer({
      isCorrect,
      selectedKey: opt.id,
      reactionText,
      stampLabel: isCorrect ? 'ЧАСТОТА ПОЙМАНА!' : 'ПОМЕХИ В ЭФИРЕ!',
      earnedPoints: isCorrect ? round.points : 0,
    });
  }

  return (
    <div>
      <div className="tape-player">
        <div className="tape-top">
          <span>{isPlaying ? '● ИДЁТ ВОСПРОИЗВЕДЕНИЕ' : '■ ПЕРЕХВАТ ЗАПИСИ'}</span>
          <span>{round.durationLabel || '0:04'}</span>
        </div>

        <div className="tape-controls">
          <button
            type="button"
            className="tape-play-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Пауза' : 'Воспроизвести запись'}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          <div className="waveform-bars" aria-hidden="true">
            {BAR_PATTERN.map((h, idx) => {
              const barRatio = idx / BAR_PATTERN.length;
              const isLit = isPlaying && progress >= barRatio;
              const dynamicH = isPlaying
                ? Math.max(22, ((h + ((idx * 17 + Math.round(progress * 100)) % 35)) % 95))
                : h * 0.65;
              return (
                <span
                  key={idx}
                  className={`wave-bar ${isLit ? 'lit' : ''}`}
                  style={{ height: `${dynamicH}%` }}
                />
              );
            })}
          </div>
        </div>

        {usingFallback && (
          <div className="tape-demo-note">
            Демо-синт активен · можешь подложить своё ГС в <code>data.js</code>
          </div>
        )}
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
