import React, { useState, useEffect } from 'react';

const DATE_TYPES = [
  { key: 'birthday', label: '生日', icon: '🎂', color: '#f472b6' },
  { key: 'anniversary', label: '纪念日', icon: '💕', color: '#ec4899' },
  { key: 'holiday', label: '节日', icon: '🎉', color: '#f59e0b' },
  { key: 'deadline', label: 'deadline', icon: '⏰', color: '#ef4444' },
  { key: 'other', label: '其他', icon: '📌', color: '#8b5cf6' },
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function daysUntil(dateStr) {
  const target = new Date(dateStr);
  const now = new Date();
  const currentYear = now.getFullYear();
  target.setFullYear(currentYear);

  // 如果今年已过，算明年的
  if (target < now && target.getDate() !== now.getDate()) {
    target.setFullYear(currentYear + 1);
  }

  const diff = target - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return { text: '今天！', isToday: true };
  if (days === 1) return { text: '明天', isToday: false };
  if (days < 0) return { text: '已过去', isToday: false };
  return { text: `${days}天后`, isToday: false };
}

function isToday(dateStr) {
  const target = new Date(dateStr);
  const now = new Date();
  return target.getMonth() === now.getMonth() && target.getDate() === now.getDate();
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export default function ImportantDates({ dates, onUpdate }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newType, setNewType] = useState('birthday');
  const [newRemindDays, setNewRemindDays] = useState(1);
  const [editingId, setEditingId] = useState(null);

  // 检查并发送提醒
  useEffect(() => {
    const checkReminders = () => {
      const today = new Date().toDateString();
      const lastCheck = localStorage.getItem('lastImportantDateCheck');

      if (lastCheck === today) return; // 今天已检查过

      dates.forEach(date => {
        const daysInfo = daysUntil(date.date);
        const remindBefore = date.remindDays || 1;

        // 提前提醒
        if (!daysInfo.isToday && daysInfo.text.includes('天后')) {
          const daysLeft = parseInt(daysInfo.text);
          if (daysLeft === remindBefore) {
            window.electronAPI?.showNotification?.(
              `📅 ${DATE_TYPES.find(t => t.key === date.type)?.icon} 重要日子提醒`,
              `"${date.title}" 将在${daysLeft}天后到来 (${formatDate(date.date)})`
            );
          }
        }

        // 当天提醒
        if (daysInfo.isToday) {
          window.electronAPI?.showNotification?.(
            `🎉 ${DATE_TYPES.find(t => t.key === date.type)?.icon} 今天是什么日子？`,
            `"${date.title}" 就是今天！${formatDate(date.date)}`
          );
        }
      });

      localStorage.setItem('lastImportantDateCheck', today);
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000); // 每分钟检查
    return () => clearInterval(interval);
  }, [dates]);

  function handleAdd() {
    if (!newTitle.trim() || !newDate) return;

    const newDateItem = {
      id: generateId(),
      title: newTitle.trim(),
      date: newDate,
      type: newType,
      remindDays: newRemindDays,
      createdAt: new Date().toISOString(),
    };

    onUpdate([...dates, newDateItem]);
    setNewTitle('');
    setNewDate('');
    setNewType('birthday');
    setNewRemindDays(1);
    setShowAdd(false);

    // 如果添加的是今天，立即提醒
    if (isToday(newDate)) {
      window.electronAPI?.showNotification?.(
        `🎉 重要日子添加成功`,
        `"${newTitle.trim()}" 就是今天！`
      );
    }
  }

  function handleDelete(id) {
    if (confirm('确定要删除这个重要日子吗？')) {
      onUpdate(dates.filter(d => d.id !== id));
    }
  }

  // 按时间排序（最近的在前）
  const sortedDates = [...dates].sort((a, b) => {
    const daysA = daysUntil(a.date).text.includes('天后') ? parseInt(daysUntil(a.date).text) : (daysUntil(a.date).isToday ? 0 : 999);
    const daysB = daysUntil(b.date).text.includes('天后') ? parseInt(daysUntil(b.date).text) : (daysUntil(b.date).isToday ? 0 : 999);
    return daysA - daysB;
  });

  // 分离今天和未来的
  const todayDates = sortedDates.filter(d => isToday(d.date));
  const upcomingDates = sortedDates.filter(d => !isToday(d.date));

  return (
    <div className="important-dates-container">
      {/* 今天的重要日子 */}
      {todayDates.length > 0 && (
        <div className="today-dates">
          <h4 className="section-title">🎉 今天</h4>
          {todayDates.map(date => {
            const typeInfo = DATE_TYPES.find(t => t.key === date.type);
            return (
              <div key={date.id} className="date-card today">
                <span className="date-icon" style={{ backgroundColor: typeInfo.color + '20', color: typeInfo.color }}>
                  {typeInfo.icon}
                </span>
                <div className="date-info">
                  <span className="date-title">{date.title}</span>
                  <span className="date-type">{typeInfo.label}</span>
                </div>
                <span className="date-days today-badge">今天！</span>
                <button className="delete-btn" onClick={() => handleDelete(date.id)}>×</button>
              </div>
            );
          })}
        </div>
      )}

      {/* 即将到来的 */}
      <div className="upcoming-dates">
        {todayDates.length === 0 && <h4 className="section-title">📅 重要日子</h4>}
        {upcomingDates.length === 0 && !showAdd && (
          <div className="empty-state">
            <span className="empty-icon">📅</span>
            <p>还没有重要日子记录</p>
            <small>添加生日、纪念日等，会提前提醒</small>
          </div>
        )}

        {upcomingDates.map(date => {
          const typeInfo = DATE_TYPES.find(t => t.key === date.type);
          const daysInfo = daysUntil(date.date);
          return (
            <div key={date.id} className={`date-card ${daysInfo.isToday ? 'today' : ''}`}>
              <span className="date-icon" style={{ backgroundColor: typeInfo.color + '20', color: typeInfo.color }}>
                {typeInfo.icon}
              </span>
              <div className="date-info">
                <span className="date-title">{date.title}</span>
                <span className="date-detail">{formatDate(date.date)} · {typeInfo.label}</span>
              </div>
              <span className={`date-days ${daysInfo.text === '明天' ? 'tomorrow' : ''}`}>
                {daysInfo.text}
              </span>
              <button className="delete-btn" onClick={() => handleDelete(date.id)}>×</button>
            </div>
          );
        })}
      </div>

      {/* 添加表单 */}
      {showAdd ? (
        <div className="date-add-form">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="标题，如：妈妈生日"
            autoFocus
          />
          <select value={newType} onChange={(e) => setNewType(e.target.value)}>
            {DATE_TYPES.map(type => (
              <option key={type.key} value={type.key}>
                {type.icon} {type.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
          />
          <div className="remind-days">
            <label>提前提醒：</label>
            <select value={newRemindDays} onChange={(e) => setNewRemindDays(Number(e.target.value))}>
              <option value={1}>1天</option>
              <option value={3}>3天</option>
              <option value={7}>7天</option>
              <option value={14}>14天</option>
              <option value={30}>30天</option>
            </select>
          </div>
          <div className="form-buttons">
            <button className="btn-primary" onClick={handleAdd} disabled={!newTitle.trim() || !newDate}>
              添加
            </button>
            <button className="btn-secondary" onClick={() => setShowAdd(false)}>
              取消
            </button>
          </div>
        </div>
      ) : (
        <button className="add-btn" onClick={() => setShowAdd(true)}>
          + 添加重要日子
        </button>
      )}
    </div>
  );
}
