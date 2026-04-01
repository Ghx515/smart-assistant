const { app, BrowserWindow, ipcMain, Notification, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const Store = require('electron-store');
const schedule = require('node-schedule');

const store = new Store({
  defaults: {
    todos: [],
    todoCategories: ['工作', '生活', '学习', '其他'],
    // 通勤清单区分上班前和下班后
    commuteItems: {
      beforeWork: [
        { id: '1', title: '🔑 钥匙/门禁卡', checked: false },
        { id: '2', title: '📱 手机', checked: false },
        { id: '3', title: '💼 工牌/工卡', checked: false },
        { id: '4', title: '🎧 耳机', checked: false },
        { id: '5', title: '🌂 雨伞（看天气）', checked: false },
      ],
      afterWork: [
        { id: '1', title: '🔌 关闭电脑电源', checked: false },
        { id: '2', title: '💡 关闭灯和空调', checked: false },
        { id: '3', title: '🔑 带好钥匙', checked: false },
        { id: '4', title: '📱 带走手机', checked: false },
        { id: '5', title: '💼 带走重要物品', checked: false },
      ],
    },
    // 便签
    notes: [
      { id: '1', content: '欢迎使用智能桌面助手！', color: '#fef3c7', createdAt: new Date().toISOString() },
    ],
    // 习惯打卡
    habits: [
      { id: '1', title: '喝水 8 杯', icon: '💧', target: 8, current: 0, unit: '杯' },
      { id: '2', title: '站立办公', icon: '🦶', target: 4, current: 0, unit: '次' },
      { id: '3', title: '眼保健操', icon: '👁️', target: 3, current: 0, unit: '次' },
    ],
    // 专注模式统计
    focusStats: {
      totalMinutes: 0,
      todayMinutes: 0,
      lastDate: new Date().toDateString(),
    },
    // 重要日子
    importantDates: [],
    settings: {
      city: '北京',
      cityCoords: { lat: 39.9042, lon: 116.4074 },  // 保存精确坐标
      workStart: '08:30',
      workEnd: '18:00',
      weatherCheckInterval: 60,
      defaultReminderMinutes: 60,
      quietHoursStart: '22:00',
      quietHoursEnd: '08:00',
      enabledNotifications: {
        clockIn: true,
        weather: true,
        taskDue: true,
      },
    },
    clockRecords: [],
    completedTasks: [],
  },
});

let mainWindow = null;
let tray = null;
let clockInJob = null;
let clockOutJob = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  });

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist-renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  let trayIcon = nativeImage.createEmpty();
  tray = new Tray(trayIcon);

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示窗口', click: () => mainWindow.show() },
    { label: '上班打卡', click: () => doClockIn() },
    { label: '下班打卡', click: () => doClockOut() },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuitting = true; app.quit(); } },
  ]);

  tray.setToolTip('智能桌面助手');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => mainWindow.show());
}

function isQuietHours() {
  const settings = store.get('settings');
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const [startH, startM] = settings.quietHoursStart.split(':').map(Number);
  const [endH, endM] = settings.quietHoursEnd.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes < endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  } else {
    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  }
}

function showNotification(title, body, type = 'general') {
  // 检查通知类型是否启用
  const notifications = store.get('settings.enabledNotifications');
  if (type === 'clockIn' && !notifications?.clockIn) return;
  if (type === 'weather' && notifications?.weather === false) return;
  if (type === 'taskDue' && notifications?.taskDue === false) return;

  if (isQuietHours()) return;
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
}

function doClockIn() {
  const now = new Date();
  const dateKey = now.toISOString().split('T')[0];
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const records = store.get('clockRecords');
  let record = records.find((r) => r.date === dateKey);

  if (!record) {
    record = { date: dateKey, checkIn: null, checkOut: null };
    records.push(record);
  }

  if (!record.checkIn) {
    record.checkIn = timeStr;
    store.set('clockRecords', records);
    if (mainWindow) {
      mainWindow.webContents.send('clock-updated', record);
    }
  }
}

function doClockOut() {
  const now = new Date();
  const dateKey = now.toISOString().split('T')[0];
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const records = store.get('clockRecords');
  let record = records.find((r) => r.date === dateKey);

  if (!record) {
    record = { date: dateKey, checkIn: null, checkOut: null };
    records.push(record);
  }

  if (!record.checkOut) {
    record.checkOut = timeStr;
    store.set('clockRecords', records);
    if (mainWindow) {
      mainWindow.webContents.send('clock-updated', record);
    }
  }
}

// 用于记录今天是否已经发送过打卡提醒
let clockInNotifiedToday = null;
let clockOutNotifiedToday = null;

function scheduleClockReminders() {
  const settings = store.get('settings');

  if (clockInJob) clockInJob.cancel();
  if (clockOutJob) clockOutJob.cancel();

  const [inH, inM] = settings.workStart.split(':').map(Number);
  const [outH, outM] = settings.workEnd.split(':').map(Number);

  console.log(`设置打卡提醒: 上班 ${inH}:${inM}, 下班 ${outH}:${outM}`);

  // 每分钟检查一次，确保不会错过
  clockInJob = schedule.scheduleJob('* * * * *', () => {
    const now = new Date();
    const today = now.toDateString();

    // 如果今天已经提醒过，跳过
    if (clockInNotifiedToday === today) return;

    // 检查是否是设置的上班时间
    if (now.getHours() === inH && now.getMinutes() === inM) {
      console.log('发送上班打卡提醒');
      showNotification('⏰ 上班打卡提醒', '该上班打卡了，别迟到哦！', 'clockIn');
      clockInNotifiedToday = today;

      // 记录到打卡记录中（标记为已提醒）
      const records = store.get('clockRecords');
      const dateKey = today;
      let record = records.find((r) => r.date === dateKey);
      if (!record) {
        record = { date: dateKey, checkIn: '提醒已发送', checkOut: null };
        records.push(record);
        store.set('clockRecords', records);
        if (mainWindow) {
          mainWindow.webContents.send('clock-updated', record);
        }
      } else if (!record.checkIn) {
        record.checkIn = '提醒已发送';
        store.set('clockRecords', records);
        if (mainWindow) {
          mainWindow.webContents.send('clock-updated', record);
        }
      }
    }
  });

  clockOutJob = schedule.scheduleJob('* * * * *', () => {
    const now = new Date();
    const today = now.toDateString();

    // 如果今天已经提醒过，跳过
    if (clockOutNotifiedToday === today) return;

    // 检查是否是设置的下班时间
    if (now.getHours() === outH && now.getMinutes() === outM) {
      console.log('发送下班打卡提醒');
      showNotification('⏰ 下班打卡提醒', '该下班打卡了，辛苦啦！', 'clockIn');
      clockOutNotifiedToday = today;

      // 记录到打卡记录中（标记为已提醒）
      const records = store.get('clockRecords');
      const dateKey = today;
      let record = records.find((r) => r.date === dateKey);
      if (!record) {
        record = { date: dateKey, checkIn: null, checkOut: '提醒已发送' };
        records.push(record);
        store.set('clockRecords', records);
        if (mainWindow) {
          mainWindow.webContents.send('clock-updated', record);
        }
      } else if (!record.checkOut) {
        record.checkOut = '提醒已发送';
        store.set('clockRecords', records);
        if (mainWindow) {
          mainWindow.webContents.send('clock-updated', record);
        }
      }
    }
  });
}

// IPC handlers
ipcMain.handle('get-store', (_event, key) => store.get(key));
ipcMain.handle('set-store', (_event, key, value) => { store.set(key, value); return true; });
ipcMain.handle('get-all-data', () => ({
  todos: store.get('todos'),
  commuteItems: store.get('commuteItems'),
  notes: store.get('notes'),
  habits: store.get('habits'),
  focusStats: store.get('focusStats'),
  importantDates: store.get('importantDates'),
  settings: store.get('settings'),
  clockRecords: store.get('clockRecords'),
  completedTasks: store.get('completedTasks'),
}));

ipcMain.handle('clock-in', () => { doClockIn(); return true; });
ipcMain.handle('clock-out', () => { doClockOut(); return true; });
ipcMain.handle('get-today-record', () => {
  const dateKey = new Date().toISOString().split('T')[0];
  return store.get('clockRecords').find((r) => r.date === dateKey) || { date: dateKey, checkIn: null, checkOut: null };
});

ipcMain.handle('show-notification', (_event, title, body) => {
  if (!isQuietHours() && Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
  return true;
});

ipcMain.handle('schedule-reminders', () => {
  scheduleClockReminders();
  return true;
});

// 重置通勤清单
ipcMain.handle('reset-commute', (_event, type) => {
  const items = store.get('commuteItems');
  if (items[type]) {
    items[type].forEach((item) => (item.checked = false));
    store.set('commuteItems', items);
  }
  return items;
});

// 更新专注统计
ipcMain.handle('update-focus-stats', (_event, minutes) => {
  const stats = store.get('focusStats');
  const today = new Date().toDateString();

  // 检查是否是新的一天
  if (stats.lastDate !== today) {
    stats.todayMinutes = 0;
    stats.lastDate = today;
  }

  stats.totalMinutes += minutes;
  stats.todayMinutes += minutes;
  store.set('focusStats', stats);
  return stats;
});

app.whenReady().then(() => {
  createWindow();
  createTray();
  scheduleClockReminders();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 重置今日打卡记录
ipcMain.handle('reset-today-clock-record', () => {
  const dateKey = new Date().toISOString().split('T')[0];
  const records = store.get('clockRecords');
  const recordIndex = records.findIndex((r) => r.date === dateKey);

  if (recordIndex >= 0) {
    records[recordIndex].checkIn = null;
    records[recordIndex].checkOut = null;
    store.set('clockRecords', records);
  }

  // 重置提醒标志
  clockInNotifiedToday = null;
  clockOutNotifiedToday = null;

  return { date: dateKey, checkIn: null, checkOut: null };
});

app.on('before-quit', () => {
  app.isQuitting = true;
  if (clockInJob) clockInJob.cancel();
  if (clockOutJob) clockOutJob.cancel();
});
