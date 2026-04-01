import React, { useState, useEffect } from 'react';
import Weather from './components/Weather';
import ClockIn from './components/ClockIn';
import TodoList from './components/TodoList';
import CommuteList from './components/CommuteList';
import CompletedList from './components/CompletedList';
import Settings from './components/Settings';
import Notes from './components/Notes';
import Habits from './components/Habits';
import FocusMode from './components/FocusMode';
import ImportantDates from './components/ImportantDates';

const TABS = [
  { key: 'today', label: '📋', text: '当天' },
  { key: 'week', label: '📅', text: '当周' },
  { key: 'month', label: '🗓️', text: '当月' },
  { key: 'commute', label: '🎒', text: '通勤' },
  { key: 'notes', label: '📝', text: '便签' },
  { key: 'habits', label: '✨', text: '习惯' },
  { key: 'focus', label: '🍅', text: '专注' },
  { key: 'dates', label: '📆', text: '日子' },
  { key: 'completed', label: '✓', text: '完成' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('today');
  const [todos, setTodos] = useState([]);
  const [commuteItems, setCommuteItems] = useState({ beforeWork: [], afterWork: [] });
  const [settings, setSettings] = useState({});
  const [clockRecord, setClockRecord] = useState({ date: '', checkIn: null, checkOut: null });
  const [completedTasks, setCompletedTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [habits, setHabits] = useState([]);
  const [focusStats, setFocusStats] = useState({ totalMinutes: 0, todayMinutes: 0, lastDate: new Date().toDateString() });
  const [importantDates, setImportantDates] = useState([]);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadData();
    const cleanup = window.electronAPI.onClockUpdated((record) => setClockRecord(record));
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  async function loadData() {
    const data = await window.electronAPI.getAllData();
    setTodos(data.todos || []);
    setCommuteItems(data.commuteItems || { beforeWork: [], afterWork: [] });
    setSettings(data.settings || {});
    setCompletedTasks(data.completedTasks || []);
    setNotes(data.notes || []);
    setHabits(data.habits || []);
    setFocusStats(data.focusStats || { totalMinutes: 0, todayMinutes: 0, lastDate: new Date().toDateString() });
    setImportantDates(data.importantDates || []);
    const record = await window.electronAPI.getTodayRecord();
    setClockRecord(record);
  }

  function updateTodos(newTodos) {
    setTodos(newTodos);
    window.electronAPI.setStore('todos', newTodos);
  }

  function updateCommuteItems(newItems) {
    setCommuteItems(newItems);
    window.electronAPI.setStore('commuteItems', newItems);
  }

  function updateNotes(newNotes) {
    setNotes(newNotes);
    window.electronAPI.setStore('notes', newNotes);
  }

  function updateHabits(newHabits) {
    setHabits(newHabits);
    window.electronAPI.setStore('habits', newHabits);
  }

  function updateFocusStats(newStats) {
    setFocusStats(newStats);
    window.electronAPI.setStore('focusStats', newStats);
  }

  function updateImportantDates(newDates) {
    setImportantDates(newDates);
    window.electronAPI.setStore('importantDates', newDates);
  }

  function updateSettings(newSettings) {
    setSettings(newSettings);
    window.electronAPI.setStore('settings', newSettings);
    window.electronAPI.scheduleReminders();
  }

  function updateCompletedTasks(newCompleted) {
    setCompletedTasks(newCompleted);
    window.electronAPI.setStore('completedTasks', newCompleted);
  }

  function handleClockUpdate(record) {
    setClockRecord(record);
  }

  function handleFocusComplete(minutes) {
    window.electronAPI.updateFocusStats(minutes).then((newStats) => {
      setFocusStats(newStats);
    });
  }

  return (
    <div className="app">
      {showSettings ? (
        <div className="settings-view">
          <div className="header">
            <h1>⚙️ 设置</h1>
            <button className="settings-btn" onClick={() => setShowSettings(false)}>
              返回
            </button>
          </div>
          <Settings settings={settings} onUpdateSettings={updateSettings} />
        </div>
      ) : (
        <div className="main-layout">
          {/* 左侧边栏 */}
          <div className="sidebar">
            <div className="sidebar-header">
              <h1>智能桌面助手</h1>
            </div>
            <Weather settings={settings} onUpdateSettings={updateSettings} />
            <ClockIn settings={settings} clockRecord={clockRecord} onClockUpdate={handleClockUpdate} />
            <button className="sidebar-settings-btn" onClick={() => setShowSettings(true)}>
              ⚙️ 设置
            </button>
          </div>

          {/* 右侧内容区 */}
          <div className="main-content">
            <div className="tabs">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  className={`tab ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}<span>{tab.text}</span>
                </button>
              ))}
            </div>

            <div className="content">
              {activeTab === 'today' && (
                <TodoList
                  todos={todos}
                  period="today"
                  onUpdate={updateTodos}
                  completedTasks={completedTasks}
                  onUpdateCompleted={updateCompletedTasks}
                />
              )}
              {activeTab === 'week' && (
                <TodoList
                  todos={todos}
                  period="week"
                  onUpdate={updateTodos}
                  completedTasks={completedTasks}
                  onUpdateCompleted={updateCompletedTasks}
                />
              )}
              {activeTab === 'month' && (
                <TodoList
                  todos={todos}
                  period="month"
                  onUpdate={updateTodos}
                  completedTasks={completedTasks}
                  onUpdateCompleted={updateCompletedTasks}
                />
              )}
              {activeTab === 'commute' && (
                <CommuteList
                  items={commuteItems}
                  onUpdate={updateCommuteItems}
                  settings={settings}
                />
              )}
              {activeTab === 'notes' && (
                <Notes notes={notes} onUpdate={updateNotes} />
              )}
              {activeTab === 'habits' && (
                <Habits habits={habits} onUpdate={updateHabits} />
              )}
              {activeTab === 'focus' && (
                <FocusMode focusStats={focusStats} onFocusComplete={handleFocusComplete} />
              )}
              {activeTab === 'dates' && (
                <ImportantDates dates={importantDates} onUpdate={updateImportantDates} />
              )}
              {activeTab === 'completed' && (
                <CompletedList
                  completedTasks={completedTasks}
                  onUpdate={updateCompletedTasks}
                  todos={todos}
                  onRestoreTodo={(todo) => {
                    const newTodos = [...todos, todo];
                    updateTodos(newTodos);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
