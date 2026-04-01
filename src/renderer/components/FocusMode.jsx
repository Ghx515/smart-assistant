import React, { useState, useEffect, useRef, useCallback } from 'react';

const FOCUS_DURATION = 25 * 60; // 25 minutes in seconds
const SHORT_BREAK = 5 * 60; // 5 minutes
const LONG_BREAK = 15 * 60; // 15 minutes

export default function FocusMode({ focusStats, onFocusComplete }) {
  const [mode, setMode] = useState('idle'); // idle, focus, shortBreak, longBreak
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION);
  const [sessions, setSessions] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [customDuration, setCustomDuration] = useState(25);
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const playNotification = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  }, []);

  const startFocus = useCallback(() => {
    clearTimer();
    setMode('focus');
    setTimeLeft(customDuration * 60);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setSessions((s) => s + 1);
          onFocusComplete(customDuration);
          playNotification();
          window.electronAPI.showNotification(
            '🎉 专注完成！',
            `恭喜完成 ${customDuration} 分钟专注时间，休息一下吧~`
          );
          setMode('idle');
          return FOCUS_DURATION;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer, customDuration, onFocusComplete, playNotification]);

  const startBreak = useCallback((breakDuration) => {
    clearTimer();
    setMode(breakDuration === LONG_BREAK ? 'longBreak' : 'shortBreak');
    setTimeLeft(breakDuration);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          playNotification();
          window.electronAPI.showNotification('⏰ 休息结束', '休息结束，准备开始新的专注吧！');
          setMode('idle');
          return FOCUS_DURATION;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer, playNotification]);

  const pause = useCallback(() => {
    clearTimer();
    setMode((m) => (m === 'focus' ? 'focusPaused' : 'breakPaused'));
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (mode === 'focusPaused') {
      setMode('focus');
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearTimer();
            setSessions((s) => s + 1);
            onFocusComplete(customDuration);
            playNotification();
            window.electronAPI.showNotification(
              '🎉 专注完成！',
              `恭喜完成 ${customDuration} 分钟专注时间！`
            );
            setMode('idle');
            return FOCUS_DURATION;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setMode('shortBreak');
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearTimer();
            playNotification();
            window.electronAPI.showNotification('⏰ 休息结束', '休息结束，准备开始新的专注吧！');
            setMode('idle');
            return FOCUS_DURATION;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }, [clearTimer, customDuration, mode, onFocusComplete, playNotification]);

  const reset = useCallback(() => {
    clearTimer();
    setMode('idle');
    setTimeLeft(customDuration * 60);
  }, [clearTimer, customDuration]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const isRunning = mode === 'focus' || mode === 'shortBreak' || mode === 'longBreak';
  const isPaused = mode === 'focusPaused' || mode === 'breakPaused';
  const progress =
    mode === 'focus' || mode === 'focusPaused'
      ? ((customDuration * 60 - timeLeft) / (customDuration * 60)) * 100
      : mode === 'shortBreak'
      ? ((SHORT_BREAK - timeLeft) / SHORT_BREAK) * 100
      : mode === 'longBreak'
      ? ((LONG_BREAK - timeLeft) / LONG_BREAK) * 100
      : 0;

  return (
    <div className="focus-container">
      <audio ref={audioRef} preload="auto">
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT" />
      </audio>

      <div className="focus-header">
        <h3>🍅 专注模式</h3>
        <button className="settings-toggle" onClick={() => setShowSettings(!showSettings)}>
          ⚙️
        </button>
      </div>

      {showSettings && (
        <div className="focus-settings">
          <label>
            专注时长（分钟）
            <input
              type="number"
              min="1"
              max="60"
              value={customDuration}
              onChange={(e) => {
                setCustomDuration(Number(e.target.value));
                if (mode === 'idle') setTimeLeft(Number(e.target.value) * 60);
              }}
            />
          </label>
        </div>
      )}

      <div className={`focus-timer ${mode === 'focus' || mode === 'focusPaused' ? 'focusing' : ''}`}>
        <div className="timer-circle" style={{ '--progress': `${progress}%` }}>
          <svg viewBox="0 0 100 100">
            <circle className="timer-bg" cx="50" cy="50" r="45" />
            <circle
              className="timer-progress"
              cx="50"
              cy="50"
              r="45"
              style={{
                strokeDasharray: `${2 * Math.PI * 45}`,
                strokeDashoffset: `${2 * Math.PI * 45 * (1 - progress / 100)}`,
              }}
            />
          </svg>
          <div className="timer-display">
            <span className="timer-time">{formatTime(timeLeft)}</span>
            <span className="timer-mode">
              {mode === 'idle' && '准备开始'}
              {(mode === 'focus' || mode === 'focusPaused') && '专注中'}
              {(mode === 'shortBreak' || mode === 'breakPaused') && '短休息'}
              {mode === 'longBreak' && '长休息'}
            </span>
          </div>
        </div>
      </div>

      <div className="focus-controls">
        {mode === 'idle' && (
          <button className="focus-btn start" onClick={startFocus}>
            ▶️ 开始专注
          </button>
        )}
        {isRunning && (
          <button className="focus-btn pause" onClick={pause}>
            ⏸️ 暂停
          </button>
        )}
        {isPaused && (
          <button className="focus-btn resume" onClick={resume}>
            ▶️ 继续
          </button>
        )}
        {(isRunning || isPaused) && (
          <button className="focus-btn reset" onClick={reset}>
            ⏹️ 停止
          </button>
        )}
      </div>

      {mode === 'idle' && sessions > 0 && (
        <div className="break-options">
          <p>休息一下？</p>
          <div className="break-buttons">
            <button onClick={() => startBreak(SHORT_BREAK)}>☕ 5分钟休息</button>
            <button onClick={() => startBreak(LONG_BREAK)}>🛋️ 15分钟休息</button>
          </div>
        </div>
      )}

      <div className="focus-stats">
        <div className="stat-item">
          <span className="stat-value">{sessions}</span>
          <span className="stat-label">本次专注次数</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{focusStats.todayMinutes || 0}</span>
          <span className="stat-label">今日专注（分钟）</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{focusStats.totalMinutes || 0}</span>
          <span className="stat-label">总计专注（分钟）</span>
        </div>
      </div>
    </div>
  );
}
