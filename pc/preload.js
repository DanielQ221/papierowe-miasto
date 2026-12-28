// jedyne, co gra dostaje od programu na komputerze: zamknięcie okna, pełny ekran i spis utworów z folderu muzyki gracza
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('Komputer', { zamknij: () => ipcRenderer.send('zamknij'), pelny: () => ipcRenderer.send('pelny'), muzyka: () => ipcRenderer.invoke('muzyka'), folder: () => ipcRenderer.send('folder') });
