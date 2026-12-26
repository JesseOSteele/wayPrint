const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('wayPrintNative', {
  print: (image) => ipcRenderer.invoke('print', image),
});
