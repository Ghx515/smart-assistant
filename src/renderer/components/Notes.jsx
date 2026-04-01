import React, { useState } from 'react';

const NOTE_COLORS = [
  { bg: '#fef3c7', border: '#f59e0b' }, // yellow
  { bg: '#dbeafe', border: '#3b82f6' }, // blue
  { bg: '#fce7f3', border: '#ec4899' }, // pink
  { bg: '#d1fae5', border: '#10b981' }, // green
  { bg: '#e9d5ff', border: '#8b5cf6' }, // purple
  { bg: '#ffedd5', border: '#f97316' }, // orange
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export default function Notes({ notes, onUpdate }) {
  const [newNoteContent, setNewNoteContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  function handleAdd() {
    if (!newNoteContent.trim()) return;

    const newNote = {
      id: generateId(),
      content: newNoteContent.trim(),
      color: NOTE_COLORS[selectedColor].bg,
      borderColor: NOTE_COLORS[selectedColor].border,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onUpdate([...(notes || []), newNote]);
    setNewNoteContent('');
  }

  function handleDelete(id) {
    if (confirm('确定要删除这张便签吗？')) {
      onUpdate(notes.filter((n) => n.id !== id));
    }
  }

  function startEdit(note) {
    setEditingId(note.id);
    setEditContent(note.content);
  }

  function saveEdit(id) {
    if (!editContent.trim()) return;
    onUpdate(
      notes.map((n) =>
        n.id === id
          ? { ...n, content: editContent.trim(), updatedAt: new Date().toISOString() }
          : n
      )
    );
    setEditingId(null);
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  }

  const sortedNotes = [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return (
    <div className="notes-container">
      <div className="notes-add-form">
        <textarea
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          placeholder="写下你的想法..."
          rows={3}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleAdd();
            }
          }}
        />
        <div className="notes-form-footer">
          <div className="color-picker">
            {NOTE_COLORS.map((color, index) => (
              <button
                key={index}
                className={`color-btn ${selectedColor === index ? 'active' : ''}`}
                style={{ backgroundColor: color.bg, borderColor: color.border }}
                onClick={() => setSelectedColor(index)}
              />
            ))}
          </div>
          <button className="add-note-btn" onClick={handleAdd} disabled={!newNoteContent.trim()}>
            添加便签
          </button>
        </div>
      </div>

      <div className="notes-grid">
        {sortedNotes.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">📝</span>
            <p>还没有便签，添加一个吧！</p>
            <small>Ctrl+Enter 快速添加</small>
          </div>
        )}

        {sortedNotes.map((note) => (
          <div
            key={note.id}
            className="note-card"
            style={{ backgroundColor: note.color, borderColor: note.borderColor }}
          >
            {editingId === note.id ? (
              <div className="note-edit">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  autoFocus
                  rows={4}
                />
                <div className="note-edit-actions">
                  <button className="save-btn" onClick={() => saveEdit(note.id)}>
                    保存
                  </button>
                  <button className="cancel-btn" onClick={() => setEditingId(null)}>
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="note-content">{note.content}</div>
                <div className="note-footer">
                  <span className="note-date">{formatDate(note.updatedAt)}</span>
                  <div className="note-actions">
                    <button className="note-action-btn" onClick={() => startEdit(note)} title="编辑">
                      ✏️
                    </button>
                    <button className="note-action-btn" onClick={() => handleDelete(note.id)} title="删除">
                      🗑️
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
