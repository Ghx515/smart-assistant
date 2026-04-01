import React from 'react';

function formatDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function CompletedList({ completedTasks, onUpdate, todos, onRestoreTodo }) {
  const sorted = [...completedTasks].sort((a, b) => {
    const timeA = new Date(a.completedAt || a.createdAt).getTime();
    const timeB = new Date(b.completedAt || b.createdAt).getTime();
    return timeB - timeA;
  });

  // 按日期分组
  const grouped = {};
  sorted.forEach((task) => {
    const dateKey = (task.completedAt || task.createdAt).split('T')[0];
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(task);
  });

  function handleRestore(task) {
    const todo = {
      id: task.id,
      title: task.title,
      dueDate: task.dueDate,
      period: task.period,
      completed: false,
      completedAt: null,
      createdAt: task.createdAt,
    };
    onRestoreTodo(todo);
    onUpdate(completedTasks.filter((t) => t.id !== task.id));
  }

  function handleDelete(taskId) {
    onUpdate(completedTasks.filter((t) => t.id !== taskId));
  }

  function handleClearAll() {
    if (confirm('确定要清空所有已完成记录吗？')) {
      onUpdate([]);
    }
  }

  if (sorted.length === 0) {
    return (
      <div className="completed-list">
        <div className="empty-state">暂无已完成任务</div>
      </div>
    );
  }

  return (
    <div className="completed-list">
      <div className="completed-header">
        <span>共 {sorted.length} 项已完成</span>
        <button className="clear-btn" onClick={handleClearAll}>清空全部</button>
      </div>

      {Object.entries(grouped).map(([date, tasks]) => (
        <div key={date} className="completed-group">
          <div className="group-date">{date}</div>
          {tasks.map((task) => (
            <div key={task.id} className="completed-item">
              <div className="completed-info">
                <span className="completed-title">{task.title}</span>
                <span className="completed-time">{formatDate(task.completedAt)}</span>
              </div>
              <div className="completed-actions">
                <button className="restore-btn" onClick={() => handleRestore(task)}>还原</button>
                <button className="delete-btn" onClick={() => handleDelete(task.id)}>删除</button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
