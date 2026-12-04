'use strict';

const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const isDevelopment = !app.isPackaged;
app.setName('Blood & Laurel');
if (process.platform === 'win32') app.setAppUserModelId('com.bloodandlaurel.game');

function installContentSecurityPolicy() {
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };
    headers['Content-Security-Policy'] = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ');
    callback({ responseHeaders: headers });
  });
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    backgroundColor: '#171411',
    title: 'Blood & Laurel',
    icon: path.join(__dirname, '..', 'assets', 'blood-and-laurel.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false
    }
  });

  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const indexPath = path.join(__dirname, '..', 'index.html');
  const galleryPath = path.join(__dirname, '..', 'sprite-gallery.html');
  const allowedLocalPages = new Set([
    pathToFileURL(indexPath).href,
    pathToFileURL(galleryPath).href
  ]);
  window.webContents.on('will-navigate', (event, targetUrl) => {
    if (!allowedLocalPages.has(targetUrl.split('#')[0])) event.preventDefault();
  });
  window.webContents.setVisualZoomLevelLimits(1, 1);
  window.loadFile(indexPath).catch((error) => {
    console.error('Blood & Laurel failed to load:', error);
  });

  if (isDevelopment && process.env.BLOOD_LAUREL_DEVTOOLS === '1') {
    window.webContents.openDevTools({ mode: 'detach' });
  }
}

app.whenReady().then(() => {
  installContentSecurityPolicy();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
