import React, { useState, useEffect } from 'react';

export default function Settings({ settings, onUpdateSettings }) {
  const [form, setForm] = useState({
    city: '',
    workStart: '',
    workEnd: '',
    weatherCheckInterval: 60,
    defaultReminderMinutes: 60,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
    clockInNotif: true,
    weatherNotif: true,
    taskDueNotif: true,
  });

  useEffect(() => {
    setForm({
      city: settings.city || '',
      workStart: settings.workStart || '08:30',
      workEnd: settings.workEnd || '18:00',
      weatherCheckInterval: settings.weatherCheckInterval || 60,
      defaultReminderMinutes: settings.defaultReminderMinutes || 60,
      quietHoursStart: settings.quietHoursStart || '22:00',
      quietHoursEnd: settings.quietHoursEnd || '08:00',
      clockInNotif: settings.enabledNotifications?.clockIn !== false,
      weatherNotif: settings.enabledNotifications?.weather !== false,
      taskDueNotif: settings.enabledNotifications?.taskDue !== false,
    });
  }, [settings]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSave() {
    onUpdateSettings({
      ...settings,
      city: form.city,
      workStart: form.workStart,
      workEnd: form.workEnd,
      weatherCheckInterval: Number(form.weatherCheckInterval),
      defaultReminderMinutes: Number(form.defaultReminderMinutes),
      quietHoursStart: form.quietHoursStart,
      quietHoursEnd: form.quietHoursEnd,
      enabledNotifications: {
        clockIn: form.clockInNotif,
        weather: form.weatherNotif,
        taskDue: form.taskDueNotif,
      },
    });
    window.electronAPI.showNotification('设置已保存', '您的偏好设置已更新');
  }

  return (
    <div className="settings-panel">
      <h3>设置</h3>

      <div className="setting-group">
        <label>城市</label>
        <input
          type="text"
          value={form.city}
          onChange={(e) => handleChange('city', e.target.value)}
          placeholder="输入城市名称，如北京"
        />
      </div>

      <div className="setting-group">
        <label>上班时间</label>
        <input
          type="time"
          value={form.workStart}
          onChange={(e) => handleChange('workStart', e.target.value)}
        />
      </div>

      <div className="setting-group">
        <label>下班时间</label>
        <input
          type="time"
          value={form.workEnd}
          onChange={(e) => handleChange('workEnd', e.target.value)}
        />
      </div>

      <div className="setting-group">
        <label>天气刷新频率（分钟）</label>
        <input
          type="number"
          min="15"
          max="240"
          value={form.weatherCheckInterval}
          onChange={(e) => handleChange('weatherCheckInterval', e.target.value)}
        />
      </div>

      <div className="setting-group">
        <label>默认提前提醒时间（分钟）</label>
        <select
          value={form.defaultReminderMinutes}
          onChange={(e) => handleChange('defaultReminderMinutes', e.target.value)}
        >
          <option value="5">5 分钟</option>
          <option value="15">15 分钟</option>
          <option value="30">30 分钟</option>
          <option value="60">1 小时</option>
          <option value="120">2 小时</option>
          <option value="1440">1 天</option>
        </select>
      </div>

      <div className="setting-group">
        <label>安静时段</label>
        <div className="quiet-hours">
          <input
            type="time"
            value={form.quietHoursStart}
            onChange={(e) => handleChange('quietHoursStart', e.target.value)}
          />
          <span>至</span>
          <input
            type="time"
            value={form.quietHoursEnd}
            onChange={(e) => handleChange('quietHoursEnd', e.target.value)}
          />
        </div>
        <small>安静时段内不弹出通知</small>
      </div>

      <div className="setting-group">
        <label>通知开关</label>
        <div className="notif-toggles">
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.clockInNotif}
              onChange={(e) => handleChange('clockInNotif', e.target.checked)}
            />
            打卡提醒
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.weatherNotif}
              onChange={(e) => handleChange('weatherNotif', e.target.checked)}
            />
            天气提醒
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.taskDueNotif}
              onChange={(e) => handleChange('taskDueNotif', e.target.checked)}
            />
            任务到期提醒
          </label>
        </div>
      </div>

      <button className="save-btn" onClick={handleSave}>保存设置</button>
    </div>
  );
}
