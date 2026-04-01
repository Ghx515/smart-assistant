import React, { useState } from 'react';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function CommuteSection({ title, icon, items, onUpdate, type, settings }) {
  const [newItem, setNewItem] = useState('');

  function handleToggle(id) {
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    onUpdate(updated);

    // Check if all items are completed
    const allChecked = updated.every((i) => i.checked);
    if (allChecked && updated.length > 0) {
      const message = type === 'beforeWork'
        ? '准备完毕！可以出发去上班了~'
        : ' checklist 完成！可以安心下班了~';
      window.electronAPI.showNotification('✅ 通勤清单完成', message);
    }
  }

  function handleAdd() {
    if (!newItem.trim()) return;
    const item = { id: generateId(), title: newItem.trim(), checked: false };
    onUpdate([...(items || []), item]);
    setNewItem('');
  }

  function handleDelete(id) {
    onUpdate(items.filter((item) => item.id !== id));
  }

  const checkedCount = items.filter((i) => i.checked).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;

  return (
    <div className="commute-section">
      <div className="commute-section-header">
        <div className="commute-section-title">
          <span className="section-icon">{icon}</span>
          <span>{title}</span>
        </div>
        <div className="commute-section-progress">
          <span className="progress-count">{checkedCount}/{totalCount}</span>
          <div className="progress-bar-small">
            <div className="progress-fill-small" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      <div className="commute-items">
        {items.map((item) => (
          <div key={item.id} className={`commute-item ${item.checked ? 'checked' : ''}`}>
            <label>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => handleToggle(item.id)}
              />
              <span className="item-text">{item.title}</span>
            </label>
            <button className="delete-btn" onClick={() => handleDelete(item.id)}>×</button>
          </div>
        ))}
      </div>

      <div className="add-item">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder={`添加${title}物品`}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button onClick={handleAdd}>+</button>
      </div>
    </div>
  );
}

export default function CommuteList({ items, onUpdate, settings }) {
  const [activeTab, setActiveTab] = useState('beforeWork');

  function updateBeforeWork(newItems) {
    onUpdate({ ...items, beforeWork: newItems });
  }

  function updateAfterWork(newItems) {
    onUpdate({ ...items, afterWork: newItems });
  }

  function handleReset() {
    if (confirm('确定要重置所有通勤清单吗？')) {
      window.electronAPI.resetCommute('beforeWork').then(() => {
        window.electronAPI.resetCommute('afterWork').then(() => {
          window.electronAPI.getAllData().then((data) => {
            onUpdate(data.commuteItems);
          });
        });
      });
      window.electronAPI.showNotification('通勤清单已重置', '明天继续加油！');
    }
  }

  const beforeWork = items.beforeWork || [];
  const afterWork = items.afterWork || [];
  const beforeChecked = beforeWork.filter(i => i.checked).length;
  const afterChecked = afterWork.filter(i => i.checked).length;
  const totalChecked = beforeChecked + afterChecked;
  const totalItems = beforeWork.length + afterWork.length;

  return (
    <div className="commute-container">
      <div className="commute-header">
        <div className="commute-tabs">
          <button
            className={`commute-tab ${activeTab === 'beforeWork' ? 'active' : ''}`}
            onClick={() => setActiveTab('beforeWork')}
          >
            <span className="tab-icon">🌅</span>
            <span className="tab-text">上班前</span>
            {beforeChecked === beforeWork.length && beforeWork.length > 0 && (
              <span className="tab-badge">✓</span>
            )}
          </button>
          <button
            className={`commute-tab ${activeTab === 'afterWork' ? 'active' : ''}`}
            onClick={() => setActiveTab('afterWork')}
          >
            <span className="tab-icon">🌙</span>
            <span className="tab-text">下班后</span>
            {afterChecked === afterWork.length && afterWork.length > 0 && (
              <span className="tab-badge">✓</span>
            )}
          </button>
        </div>
        <button className="reset-all-btn" onClick={handleReset} title="重置所有清单">
          🔄
        </button>
      </div>

      <div className="commute-progress-total">
        <div className="progress-header">
          <span className="progress-title">今日通勤准备</span>
          <span className="progress-text">{totalChecked}/{totalItems}</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: totalItems > 0 ? `${(totalChecked / totalItems) * 100}%` : '0%' }}
          ></div>
        </div>
      </div>

      {activeTab === 'beforeWork' && (
        <CommuteSection
          title="上班前检查"
          icon="🌅"
          items={beforeWork}
          onUpdate={updateBeforeWork}
          type="beforeWork"
          settings={settings}
        />
      )}

      {activeTab === 'afterWork' && (
        <CommuteSection
          title="下班后检查"
          icon="🌙"
          items={afterWork}
          onUpdate={updateAfterWork}
          type="afterWork"
          settings={settings}
        />
      )}
    </div>
  );
}
