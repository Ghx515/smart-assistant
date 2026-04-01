import React, { useState } from 'react';

const HABIT_ICONS = ['💧', '🏃', '📚', '🧘', '🥗', '😴', '💊', '🦷', '🧹', '💰', '🎸', '🎨'];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getTodayKey() {
  return new Date().toISOString().split('T')[0];
}

export default function Habits({ habits, onUpdate }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState(1);
  const [newUnit, setNewUnit] = useState('次');
  const [selectedIcon, setSelectedIcon] = useState(0);

  function handleAdd() {
    if (!newTitle.trim()) return;

    const newHabit = {
      id: generateId(),
      title: newTitle.trim(),
      icon: HABIT_ICONS[selectedIcon],
      target: Number(newTarget) || 1,
      current: 0,
      unit: newUnit || '次',
      records: {},
      createdAt: new Date().toISOString(),
    };

    onUpdate([...habits, newHabit]);
    setNewTitle('');
    setNewTarget(1);
    setNewUnit('次');
    setSelectedIcon(0);
    setShowAdd(false);
  }

  function handleIncrement(habit) {
    const today = getTodayKey();
    const newCurrent = Math.min(habit.current + 1, habit.target);
    const isCompleted = newCurrent >= habit.target && habit.current < habit.target;

    const updated = habits.map((h) =>
      h.id === habit.id
        ? { ...h, current: newCurrent, records: { ...h.records, [today]: newCurrent } }
        : h
    );

    onUpdate(updated);

    if (isCompleted) {
      window.electronAPI.showNotification(
        '🎉 习惯打卡完成',
        `恭喜！今日「${habit.title}」目标达成！`
      );
    }
  }

  function handleDecrement(habit) {
    const today = getTodayKey();
    const newCurrent = Math.max(habit.current - 1, 0);

    onUpdate(
      habits.map((h) =>
        h.id === habit.id ? { ...h, current: newCurrent, records: { ...h.records, [today]: newCurrent } } : h
      )
    );
  }

  function handleReset(habit) {
    const today = getTodayKey();
    onUpdate(
      habits.map((h) =>
        h.id === habit.id ? { ...h, current: 0, records: { ...h.records, [today]: 0 } } : h
      )
    );
  }

  function handleDelete(id) {
    if (confirm('确定要删除这个习惯吗？')) {
      onUpdate(habits.filter((h) => h.id !== id));
    }
  }

  const today = getTodayKey();

  // Check if it's a new day and reset current counts
  React.useEffect(() => {
    const lastCheck = localStorage.getItem('habitsLastCheck');
    if (lastCheck !== today) {
      const resetHabits = habits.map((h) => ({
        ...h,
        current: h.records?.[today] || 0,
      }));
      if (resetHabits.some((h, i) => h.current !== habits[i].current)) {
        onUpdate(resetHabits);
      }
      localStorage.setItem('habitsLastCheck', today);
    }
  }, [habits, today, onUpdate]);

  return (
    <div className="habits-container">
      <div className="habits-header">
        <h3>今日习惯打卡</h3>
        <button className="add-habit-btn" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? '取消' : '+ 添加习惯'}
        </button>
      </div>

      {showAdd && (
        <div className="habit-add-form">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="习惯名称，如：喝水、运动..."
            autoFocus
          />
          <div className="habit-form-row">
            <input
              type="number"
              min="1"
              max="100"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder="目标次数"
            />
            <input
              type="text"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              placeholder="单位（杯、次、分钟）"
            />
          </div>
          <div className="habit-icon-picker">
            {HABIT_ICONS.map((icon, index) => (
              <button
                key={index}
                className={`icon-btn ${selectedIcon === index ? 'active' : ''}`}
                onClick={() => setSelectedIcon(index)}
              >
                {icon}
              </button>
            ))}
          </div>
          <button className="btn-primary" onClick={handleAdd} disabled={!newTitle.trim()}>
            创建习惯
          </button>
        </div>
      )}

      <div className="habits-list">
        {habits.length === 0 && !showAdd && (
          <div className="empty-state">
            <span className="empty-icon">✨</span>
            <p>还没有习惯打卡，添加一个养成好习惯吧！</p>
          </div>
        )}

        {habits.map((habit) => {
          const progress = Math.min((habit.current / habit.target) * 100, 100);
          const isCompleted = habit.current >= habit.target;

          return (
            <div key={habit.id} className={`habit-card ${isCompleted ? 'completed' : ''}`}>
              <div className="habit-info">
                <span className="habit-icon">{habit.icon}</span>
                <div className="habit-details">
                  <span className="habit-title">{habit.title}</span>
                  <div className="habit-progress-bar">
                    <div className="habit-progress-fill" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="habit-counter">
                <button className="counter-btn" onClick={() => handleDecrement(habit)} disabled={habit.current <= 0}>
                  −
                </button>
                <span className={`counter-value ${isCompleted ? 'completed' : ''}`}>
                  {habit.current}/{habit.target}
                  <small>{habit.unit}</small>
                </span>
                <button className="counter-btn" onClick={() => handleIncrement(habit)} disabled={isCompleted}>
                  +
                </button>
              </div>

              <div className="habit-actions">
                <button className="habit-reset-btn" onClick={() => handleReset(habit)} title="重置今日">
                  ↺
                </button>
                <button className="habit-delete-btn" onClick={() => handleDelete(habit.id)} title="删除">
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
