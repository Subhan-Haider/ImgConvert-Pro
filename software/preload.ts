import { contextBridge, ipcRenderer, webUtils } from 'electron';

// Expose standard IPC
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})

// Expose custom window controls
contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  showItemInFolder: (path: string) => ipcRenderer.send('show-item-in-folder', path),
  saveFile: (sourcePath: string, defaultName: string) => ipcRenderer.invoke('save-file', sourcePath, defaultName),
  getPathForFile: (file: File) => {
    try {
      return webUtils ? webUtils.getPathForFile(file) : (file as any).path;
    } catch {
      return (file as any).path;
    }
  },
  runOpenConverter: (args: string[]) => ipcRenderer.invoke('run-open-converter', ...args),
  runFfmpeg: (args: string[]) => ipcRenderer.invoke('run-ffmpeg', ...args),
  readFileBase64: (filePath: string) => ipcRenderer.invoke('read-file-base64', filePath),
  onOpenConverterProgress: (callback: (data: string) => void) => {
    const handler = (_event: any, data: string) => callback(data);
    ipcRenderer.on('open-converter-progress', handler);
    return () => ipcRenderer.off('open-converter-progress', handler);
  }
})
