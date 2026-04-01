import React, { useState, useEffect } from 'react';

const CATEGORIES = [
  { key: 'all', label: '全部', icon: '📋', color: '#6366f1' },
  { key: '工作', label: '工作', icon: '💼', color: '#3b82f6' },
  { key: '生活', label: '生活', icon: '🏠', color: '#10b981' },
  { key: '学习', label: '学习', icon: '📚', color: '#f59e0b' },
  { key: '其他', label: '其他', icon: '📌', color: '#8b5cf6' },
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getTodayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getWeekStart() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getMonthStart() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getPeriodStart(period) {
  switch (period) {
    case 'today': return getTodayStart();
    case 'week': return getWeekStart();
    case 'month': return getMonthStart();
    default: return getTodayStart();
  }
}

function formatDueDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = d - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days < 0) return '已过期';
  if (days === 0) return '今天';
  if (days === 1) return '明天';
  if (days < 7) return `${days}天后`;
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

export default function TodoList({ todos, period, onUpdate, completedTasks, onUpdateCompleted }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newCategory, setNewCategory] = useState('工作');
  const [activeCategory, setActiveCategory] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editCategory, setEditCategory] = useState('工作');

  const periodStart = getPeriodStart(period);

  // 先按时间段筛选
  const periodTodos = todos.filter((t) => {
    if (!t.dueDate) return period === 'today';
    const dueTime = new Date(t.dueDate).getTime();
    return dueTime >= periodStart;
  });

  // 再按分类筛选
  const filteredTodos = activeCategory === 'all'
    ? periodTodos
    : periodTodos.filter((t) => t.category === activeCategory);

  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  // 统计各分类数量
  const categoryCounts = {};
  CATEGORIES.forEach(cat => {
    if (cat.key === 'all') {
      categoryCounts[cat.key] = periodTodos.length;
    } else {
      categoryCounts[cat.key] = periodTodos.filter(t => t.category === cat.key).length;
    }
  });

  function handleAdd() {
    if (!newTitle.trim()) return;
    let dueDate = null;
    if (newDate) {
      dueDate = newTime ? `${newDate}T${newTime}:00` : `${newDate}T23:59:00`;
    }
    const todo = {
      id: generateId(),
      title: newTitle.trim(),
      dueDate,
      period,
      category: newCategory,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    onUpdate([...todos, todo]);
    setNewTitle('');
    setNewDate('');
    setNewTime('');
    setNewCategory('工作');
    setShowAdd(false);

    // 设置到期提醒
    if (dueDate) {
      const due = new Date(dueDate).getTime() - 60 * 1000;
      const now = Date.now();
      if (due > now) {
        setTimeout(() => {
          window.electronAPI.showNotification(
            '任务即将到期',
            `"${newTitle.trim()}" 将在1分钟后到期`
          );
        }, due - now);
      }
    }
  }

  function handleComplete(todo) {
    const updated = todos.map((t) =>
      t.id === todo.id ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
    );
    onUpdate(updated);
    onUpdateCompleted([...completedTasks, { ...todo, completed: true, completedAt: new Date().toISOString() }]);
    window.electronAPI.showNotification('任务完成', `"${todo.title}" 已完成！`);
  }

  function handleDelete(id) {
    onUpdate(todos.filter((t) => t.id !== id));
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditCategory(todo.category || '工作');
    if (todo.dueDate) {
      const d = new Date(todo.dueDate);
      setEditDate(d.toISOString().split('T')[0]);
      setEditTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    } else {
      setEditDate('');
      setEditTime('');
    }
  }

  function saveEdit(id) {
    let dueDate = null;
    if (editDate) {
      dueDate = editTime ? `${editDate}T${editTime}:00` : `${editDate}T23:59:00`;
    }
    const updated = todos.map((t) =>
      t.id === id ? { ...t, title: editTitle.trim(), dueDate, category: editCategory } : t
    );
    onUpdate(updated);
    setEditingId(null);
  }

  const activeCategoryInfo = CATEGORIES.find(c => c.key === activeCategory);

  return (
    <div className="todo-list-container">
      {/* 分类筛选标签 */}
      <div className="category-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            className={`category-tab ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.key)}
            style={{ '--cat-color': cat.color }}
          >
            <span className="cat-icon">{cat.icon}</span>
            <span className="cat-label">{cat.label}</span>
            <span className="cat-count">{categoryCounts[cat.key] || 0}</span>
          </button>
        ))}
      </div>

      <div className="todo-list">
        {sortedTodos.length === 0 && !showAdd && (
          <div className="empty-state">
            <span className="empty-icon">{activeCategoryInfo?.icon || '📝'}</span>
            <p>暂无{activeCategory === 'all' ? '' : activeCategoryInfo?.label}待办任务</p>
          </div>
        )}

        {sortedTodos.map((todo) => (
          <div key={todo.id} className={`todo-item ${isOverdue(todo.dueDate) && !todo.completed ? 'overdue' : ''}`}>
            {editingId === todo.id ? (
              <div className="edit-form">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  autoFocus
                />
                <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
                  {CATEGORIES.filter(c => c.key !== 'all').map(c => (
                    <option key={c.key} value={c.key}>{c.icon} {c.label}</option>
                  ))}
                </select>
                <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)} />
                <button onClick={() => saveEdit(todo.id)}>保存</button>
                <button onClick={() => setEditingId(null)}>取消</button>
              </div>
            ) : (
              <>
                <div className="todo-main">
                  <span className="todo-category-badge" style={{ backgroundColor: CATEGORIES.find(c => c.key === todo.category)?.color + '20', color: CATEGORIES.find(c => c.key === todo.category)?.color }}>
                    {CATEGORIES.find(c => c.key === todo.category)?.icon}
                  </span>
                  <span className="todo-title">{todo.title}</span>
                </div>
                <div className="todo-meta">
                  {todo.dueDate && (
                    <span className={`todo-due ${isOverdue(todo.dueDate) ? 'overdue-text' : ''}`}>
                      {formatDueDate(todo.dueDate)}
                    </span>
                  )}
                  <div className="todo-actions">
                    {!todo.completed && (
                      <>
                        <button className="action-btn complete" onClick={() => handleComplete(todo)}>完成</button>
                        <button className="action-btn edit" onClick={() => startEdit(todo)}>编辑</button>
                      </>
                    )}
                    <button className="action-btn delete" onClick={() => handleDelete(todo.id)}>删除</button>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}

        {showAdd ? (
          <div className="add-form">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="任务标题"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
              {CATEGORIES.filter(c => c.key !== 'all').map(c => (
                <option key={c.key} value={c.key}>{c.icon} {c.label}</option>
              ))}
            </select>
            <div className="date-row">
              <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
            </div>
            <div className="form-buttons">
              <button className="btn-primary" onClick={handleAdd}>添加</button>
              <button className="btn-secondary" onClick={() => setShowAdd(false)}>取消</button>
            </div>
          </div>
        ) : (
          <button className="add-btn" onClick={() => setShowAdd(true)}>+ 添加新任务</button>
        )}
      </div>
    </div>
  );
}
