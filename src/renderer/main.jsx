import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/App.css';
import { createMobileAPI } from './storage';

// 初始化移动端 API（桌面端会使用已有的 electronAPI）
if (!window.electronAPI) {
  window.electronAPI = createMobileAPI();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
