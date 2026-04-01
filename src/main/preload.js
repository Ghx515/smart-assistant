const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getStore: (key) => ipcRenderer.invoke('get-store', key),
  setStore: (key, value) => ipcRenderer.invoke('set-store', key, value),
  getAllData: () => ipcRenderer.invoke('get-all-data'),
  clockIn: () => ipcRenderer.invoke('clock-in'),
  clockOut: () => ipcRenderer.invoke('clock-out'),
  getTodayRecord: () => ipcRenderer.invoke('get-today-record'),
  showNotification: (title, body) => ipcRenderer.invoke('show-notification', title, body),
  scheduleReminders: () => ipcRenderer.invoke('schedule-reminders'),
  resetCommute: (type) => ipcRenderer.invoke('reset-commute', type),
  updateFocusStats: (minutes) => ipcRenderer.invoke('update-focus-stats', minutes),
  resetTodayClockRecord: () => ipcRenderer.invoke('reset-today-clock-record'),
  onClockUpdated: (callback) => {
    ipcRenderer.on('clock-updated', (event, record) => callback(record));
  },
  removeClockListener: () => {
    ipcRenderer.removeAllListeners('clock-updated');
  },
});
