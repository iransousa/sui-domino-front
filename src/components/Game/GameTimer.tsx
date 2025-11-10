/**
 * GameTimer Component
 * Displays a circular countdown timer for player turns
 */

import React, { useEffect, useState } from 'react';
import './GameTimer.css';

interface GameTimerProps {
  duration: number; // seconds
  isActive: boolean;
  onTimeUp?: () => void;
}

const GameTimer: React.FC<GameTimerProps> = ({ duration, isActive, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(duration);
      setProgress(100);
      return;
    }

    setTimeLeft(duration);
    setProgress(100);

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;

        if (newTime <= 0) {
          clearInterval(interval);
          onTimeUp?.();
          return 0;
        }

        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [duration, isActive, onTimeUp]);

  useEffect(() => {
    const newProgress = (timeLeft / duration) * 100;
    setProgress(newProgress);
  }, [timeLeft, duration]);

  if (!isActive) return null;

  // Calculate stroke-dashoffset for circular progress
  const circumference = 2 * Math.PI * 16; // radius = 16
  const strokeOffset = circumference - (progress / 100) * circumference;

  // Color based on time left
  const getColor = () => {
    if (timeLeft <= 5) return '#ff1400'; // Red
    if (timeLeft <= 10) return '#ffbe00'; // Yellow
    return '#00be33'; // Green
  };

  return (
    <div className="game-timer">
      <svg className="game-timer__svg" viewBox="0 0 36 36">
        <circle
          className="game-timer__background"
          cx="18"
          cy="18"
          r="16"
        ></circle>
        <circle
          className="game-timer__progress"
          cx="18"
          cy="18"
          r="16"
          style={{
            strokeDashoffset: strokeOffset,
            stroke: getColor(),
          }}
        ></circle>
      </svg>
      <span className="game-timer__text" style={{ color: getColor() }}>
        {timeLeft}
      </span>
    </div>
  );
};

export default GameTimer;
