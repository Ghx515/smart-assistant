// Capacitor 移动端存储兼容层
// 如果有 Electron API 则使用 Electron store，否则使用 localStorage

const MOBILE_STORAGE_KEY = 'smart_assistant_data';

// 默认数据
const DEFAULTS = {
  todos: [],
  todoCategories: ['工作', '生活', '学习', '其他'],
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
  notes: [
    { id: '1', content: '欢迎使用智能桌面助手！', color: '#fef3c7', createdAt: new Date().toISOString() },
  ],
  habits: [
    { id: '1', title: '喝水 8 杯', icon: '💧', target: 8, current: 0, unit: '杯' },
    { id: '2', title: '站立办公', icon: '🦶', target: 4, current: 0, unit: '次' },
    { id: '3', title: '眼保健操', icon: '👁️', target: 3, current: 0, unit: '次' },
  ],
  focusStats: {
    totalMinutes: 0,
    todayMinutes: 0,
    lastDate: new Date().toDateString(),
  },
  importantDates: [],
  settings: {
    city: '北京',
    cityCoords: { lat: 39.9042, lon: 116.4074 },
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
};

// localStorage 实现
class MobileStorage {
  constructor() {
    this.data = this._loadAll();
  }

  _loadAll() {
    try {
      const stored = localStorage.getItem(MOBILE_STORAGE_KEY);
      if (stored) {
        return { ...DEFAULTS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('加载存储失败:', e);
    }
    return { ...DEFAULTS };
  }

  _saveAll() {
    try {
      localStorage.setItem(MOBILE_STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('保存存储失败:', e);
    }
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this._saveAll();
  }

  getAll() {
    return { ...this.data };
  }

  // 获取所有数据（兼容 Electron API 格式）
  getAllData() {
    return {
      todos: this.data.todos,
      commuteItems: this.data.commuteItems,
      notes: this.data.notes,
      habits: this.data.habits,
      focusStats: this.data.focusStats,
      importantDates: this.data.importantDates,
      settings: this.data.settings,
      clockRecords: this.data.clockRecords,
      completedTasks: this.data.completedTasks,
    };
  }

  // 获取今日打卡记录
  getTodayRecord() {
    const dateKey = new Date().toISOString().split('T')[0];
    const records = this.data.clockRecords || [];
    return records.find((r) => r.date === dateKey) || { date: dateKey, checkIn: null, checkOut: null };
  }

  // 打卡
  clockIn() {
    const now = new Date();
    const dateKey = now.toISOString().split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    let records = this.data.clockRecords || [];
    let record = records.find((r) => r.date === dateKey);

    if (!record) {
      record = { date: dateKey, checkIn: null, checkOut: null };
      records.push(record);
    }

    if (!record.checkIn) {
      record.checkIn = timeStr;
      this.data.clockRecords = records;
      this._saveAll();
    }
    return record;
  }

  clockOut() {
    const now = new Date();
    const dateKey = now.toISOString().split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    let records = this.data.clockRecords || [];
    let record = records.find((r) => r.date === dateKey);

    if (!record) {
      record = { date: dateKey, checkIn: null, checkOut: null };
      records.push(record);
    }

    if (!record.checkOut) {
      record.checkOut = timeStr;
      this.data.clockRecords = records;
      this._saveAll();
    }
    return record;
  }

  // 重置今日打卡
  resetTodayClockRecord() {
    const dateKey = new Date().toISOString().split('T')[0];
    let records = this.data.clockRecords || [];
    const recordIndex = records.findIndex((r) => r.date === dateKey);

    if (recordIndex >= 0) {
      records[recordIndex].checkIn = null;
      records[recordIndex].checkOut = null;
      this.data.clockRecords = records;
      this._saveAll();
    }
    return { date: dateKey, checkIn: null, checkOut: null };
  }

  // 重置通勤清单
  resetCommute(type) {
    const items = this.data.commuteItems;
    if (items[type]) {
      items[type].forEach((item) => (item.checked = false));
      this.data.commuteItems = items;
      this._saveAll();
    }
    return items;
  }

  // 更新专注统计
  updateFocusStats(minutes) {
    const stats = this.data.focusStats;
    const today = new Date().toDateString();

    if (stats.lastDate !== today) {
      stats.todayMinutes = 0;
      stats.lastDate = today;
    }

    stats.totalMinutes += minutes;
    stats.todayMinutes += minutes;
    this.data.focusStats = stats;
    this._saveAll();
    return stats;
  }

  // 显示通知（手机端使用 Capacitor Haptics）
  async showNotification(title, body) {
    try {
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
      }
      // Capacitor 通知插件会在这里使用
      if (window.Capacitor?.Plugins?.Haptics) {
        await window.Capacitor.Plugins.Haptics.impact({ style: 'medium' });
      }
    } catch (e) {
      console.error('通知失败:', e);
    }
    // 在手机上显示一个 toast 代替通知
    if (window.showToast) {
      window.showToast(title, body);
    }
  }

  // 安排提醒（手机端简化处理）
  scheduleReminders() {
    console.log('手机端提醒已设置');
  }

  // 更新打卡记录回调
  onClockUpdated(callback) {
    // 手机端暂时不支持实时更新，保存后手动调用
    this._clockCallback = callback;
  }

  notifyClockUpdate(record) {
    if (this._clockCallback) {
      this._clockCallback(record);
    }
  }
}

// 根据环境选择存储方式
let storage;

if (window.electronAPI) {
  // Electron 环境
  storage = null; // 使用 electronAPI
} else {
  // 移动端环境
  storage = new MobileStorage();
}

// 导出兼容的 API
export function createMobileAPI() {
  if (window.electronAPI) {
    return window.electronAPI;
  }

  return {
    getStore: (key) => storage.get(key),
    setStore: (key, value) => storage.set(key, value),
    getAllData: () => storage.getAllData(),
    getTodayRecord: () => storage.getTodayRecord(),
    clockIn: () => {
      const record = storage.clockIn();
      storage.notifyClockUpdate(record);
      return record;
    },
    clockOut: () => {
      const record = storage.clockOut();
      storage.notifyClockUpdate(record);
      return record;
    },
    resetTodayClockRecord: () => storage.resetTodayClockRecord(),
    resetCommute: (type) => storage.resetCommute(type),
    updateFocusStats: (minutes) => storage.updateFocusStats(minutes),
    showNotification: (title, body) => storage.showNotification(title, body),
    scheduleReminders: () => storage.scheduleReminders(),
    onClockUpdated: (callback) => storage.onClockUpdated(callback),
    // 移动端特有：用于添加 Haptics 插件
    Haptics: window.Capacitor?.Plugins?.Haptics,
  };
}

export { storage };
