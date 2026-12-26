// jedyne, co gra dostaje od programu na komputerze: zamknięcie okna i pełny ekran
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('Komputer', { zamknij: () => ipcRenderer.send('zamknij'), pelny: () => ipcRenderer.send('pelny') });
