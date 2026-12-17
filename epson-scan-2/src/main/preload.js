'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getScanners: () => ipcRenderer.invoke('get-scanners'),
  saveScanners: (list) => ipcRenderer.send('save-scanners', list),
  cancelSettings: () => ipcRenderer.send('cancel-settings'),
  openSettings: () => ipcRenderer.send('open-settings'),
  onScannersChanged: (cb) => ipcRenderer.on('scanners-changed', () => cb()),
  playError: () => ipcRenderer.send('play-error')
});
