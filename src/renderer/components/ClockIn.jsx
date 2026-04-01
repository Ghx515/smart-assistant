import React, { useState, useEffect } from 'react';

export default function ClockIn({ settings, clockRecord, onClockUpdate }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function handleResetCommute() {
    if (confirm('确定要重置所有通勤清单吗？')) {
      window.electronAPI.resetCommute('beforeWork');
      window.electronAPI.resetCommute('afterWork');
      window.electronAPI.showNotification('通勤清单已重置', '明天继续加油！');
    }
  }

  // 重置打卡提醒状态
  async function handleResetClockReminders() {
    if (confirm('确定要重置今天的打卡提醒吗？')) {
      const record = await window.electronAPI.resetTodayClockRecord();
      onClockUpdate(record);
      window.electronAPI.showNotification('打卡提醒已重置', '今天会再次收到打卡提醒');
    }
  }

  // 计算距离打卡时间的倒计时
  function getCountdown(targetTime) {
    if (!targetTime) return null;
    const [hours, minutes] = targetTime.split(':').map(Number);
    const target = new Date();
    target.setHours(hours, minutes, 0, 0);

    const diff = target - currentTime;
    if (diff < 0) return null; // 时间已过

    const hrs = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return hrs > 0 ? `${hrs}小时${mins}分钟` : `${mins}分钟`;
  }

  // 判断打卡时间状态
  // checkIn/checkOut 的值可能是: null(未提醒), '提醒已发送'(已提醒), 或具体时间点
  function getTimeStatus(targetTime, recordValue) {
    if (!targetTime) return 'normal';
    const [hours, minutes] = targetTime.split(':').map(Number);
    const target = new Date();
    target.setHours(hours, minutes, 0, 0);

    if (recordValue) return 'completed'; // 已提醒
    if (currentTime > target) return 'missed'; // 已过时间但未提醒
    return 'upcoming'; // 即将到来
  }

  const workStartStatus = getTimeStatus(settings.workStart, clockRecord.checkIn);
  const workEndStatus = getTimeStatus(settings.workEnd, clockRecord.checkOut);
  const workStartCountdown = getCountdown(settings.workStart);
  const workEndCountdown = getCountdown(settings.workEnd);

  const formatCurrentTime = () => {
    return currentTime.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // 获取状态显示文本
  function getStatusText(recordValue, status, countdown) {
    if (status === 'completed') {
      return recordValue === '提醒已发送' ? '✓ 已提醒' : `✓ ${recordValue}`;
    }
    if (status === 'missed') return '已错过';
    if (status === 'upcoming' && countdown) return `还有 ${countdown}`;
    return '等待中';
  }

  return (
    <div className="clock-in-module">
      <div className="clock-header">
        <h3>⏰ 打卡提醒</h3>
        <span className="current-time">{formatCurrentTime()}</span>
      </div>

      <div className="clock-times">
        <div className={`clock-time ${workStartStatus}`}>
          <span className="label">上班打卡</span>
          <span className="time">{settings.workStart || '--:--'}</span>
          <span className="status-text">
            {getStatusText(clockRecord.checkIn, workStartStatus, workStartCountdown)}
          </span>
        </div>

        <div className={`clock-time ${workEndStatus}`}>
          <span className="label">下班打卡</span>
          <span className="time">{settings.workEnd || '--:--'}</span>
          <span className="status-text">
            {getStatusText(clockRecord.checkOut, workEndStatus, workEndCountdown)}
          </span>
        </div>
      </div>

      <div className="clock-info">
        <p className="reminder-text">
          💡 将在设定时间自动推送打卡提醒
        </p>
        <div className="clock-actions">
          <button className="reset-reminder-btn" onClick={handleResetClockReminders}>
            🔔 重置提醒
          </button>
          <button className="reset-commute-btn" onClick={handleResetCommute}>
            🎒 重置通勤
          </button>
        </div>
      </div>
    </div>
  );
}
