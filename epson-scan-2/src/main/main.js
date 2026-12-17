'use strict';
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const sound = require('./sound');

const ICON = path.join(__dirname, '..', '..', 'build', 'icon.ico');
const RENDERER = path.join(__dirname, '..', 'renderer');

let mainWin = null;
let settingsWin = null;

// Lista de scanners cadastrados (arquivo do próprio app, na pasta de dados do usuário). Começa vazia.
const cfgFile = () => path.join(app.getPath('userData'), 'scanners.json');

function sanitize(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 8).map((x) => ({
    name: String((x && x.name) || '').slice(0, 60),
    model: String((x && x.model) || '').slice(0, 40),
    conn: String((x && x.conn) || '').slice(0, 40)
  })).filter((x) => x.name);
}
function loadScanners() {
  try { return sanitize(JSON.parse(fs.readFileSync(cfgFile(), 'utf8'))); } catch (_) { return []; }
}
function saveScanners(list) {
  try {
    fs.mkdirSync(path.dirname(cfgFile()), { recursive: true });
    fs.writeFileSync(cfgFile(), JSON.stringify(sanitize(list)));
  } catch (_) { /* sem permissão de gravação: segue sem persistir */ }
}

function baseOptions(extra) {
  return Object.assign({
    icon: ICON,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#f3f3f3',
    useContentSize: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  }, extra);
}

function createMainWindow() {
  mainWin = new BrowserWindow(baseOptions({
    width: 880, height: 600,
    resizable: false, maximizable: false, fullscreenable: false,
    title: 'Epson Scan 2'
  }));
  mainWin.removeMenu();
  mainWin.loadFile(path.join(RENDERER, 'main.html'));
  mainWin.once('ready-to-show', () => mainWin.show());
  mainWin.on('page-title-updated', (e) => e.preventDefault());
  mainWin.on('closed', () => { mainWin = null; });
}

function openSettings() {
  if (settingsWin && !settingsWin.isDestroyed()) { settingsWin.focus(); return; }
  settingsWin = new BrowserWindow(baseOptions({
    parent: mainWin || undefined,
    modal: !!mainWin,
    width: 550, height: 306,
    resizable: false, minimizable: false, maximizable: false, fullscreenable: false,
    title: 'Definições do scanner',
    backgroundColor: '#ffffff'
  }));
  settingsWin.removeMenu();
  settingsWin.loadFile(path.join(RENDERER, 'settings.html'));
  settingsWin.once('ready-to-show', () => settingsWin.show());
  settingsWin.on('page-title-updated', (e) => e.preventDefault());
  settingsWin.on('closed', () => { settingsWin = null; });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWin) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.focus(); }
  });
  app.whenReady().then(() => { sound.start(); createMainWindow(); });

  ipcMain.handle('get-scanners', () => loadScanners());
  ipcMain.on('open-settings', () => openSettings());
  ipcMain.on('save-scanners', (_e, list) => {
    saveScanners(list);
    if (mainWin && !mainWin.isDestroyed()) mainWin.webContents.send('scanners-changed');
    if (settingsWin && !settingsWin.isDestroyed()) settingsWin.close();
  });
  ipcMain.on('cancel-settings', () => { if (settingsWin && !settingsWin.isDestroyed()) settingsWin.close(); });
  ipcMain.on('play-error', () => sound.playError());

  app.on('before-quit', () => sound.dispose());
  app.on('window-all-closed', () => app.quit());
}
