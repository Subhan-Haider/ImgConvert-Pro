import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

process.env.APP_ROOT = path.join(__dirname, '..');

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL'];
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron');
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST;

let win: BrowserWindow | null;

const { protocol } = require('electron');
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'local-resource',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      bypassCSP: true,
      stream: true,
    }
  }
]);

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'favicon.ico'),
    width: 1200,
    height: 800,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#f1f5f9', // slate-100
      symbolColor: '#475569', // slate-600
      height: 32, // matches h-8
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      webSecurity: false,
    },
  });

  // Window control IPC handlers
  ipcMain.on('window-minimize', () => {
    win?.minimize();
  });
  
  ipcMain.on('window-maximize', () => {
    if (win?.isMaximized()) {
      win?.unmaximize();
    } else {
      win?.maximize();
    }
  });

  ipcMain.on('window-close', () => {
    win?.close();
  });

  ipcMain.handle('select-directory', async () => {
    if (!win) return null;
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      properties: ['openDirectory'],
    });
    if (canceled) {
      return null;
    } else {
      return filePaths[0];
    }
  });

  ipcMain.on('log-error', (event, msg) => {
    console.log('RENDERER ERROR:', msg);
  });

  ipcMain.on('show-item-in-folder', (event, filePath) => {
    shell.showItemInFolder(filePath);
  });

  ipcMain.handle('save-file', async (event, sourcePath: string, defaultName: string) => {
    if (!win) return null;
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      defaultPath: defaultName
    });
    if (canceled || !filePath) return null;
    const fs = require('fs');
    fs.copyFileSync(sourcePath, filePath);
    return filePath;
  });

  ipcMain.handle('read-file-base64', async (_event, filePath: string) => {
    try {
      const fs = require('fs');
      const mime = require('mime-types') as any;
      const data = fs.readFileSync(filePath);
      const base64 = data.toString('base64');
      const mimeType = mime.lookup(filePath) || 'application/octet-stream';
      return { success: true, data: base64, mimeType };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('run-open-converter', async (event, inputPath: string, outputFormat: string, options: any) => {
    return new Promise((resolve) => {
      const os = require('os');
      const tempDir = os.tmpdir();
      const outputPath = path.join(tempDir, `converted_${Date.now()}.${outputFormat}`);
      
      const exePath = path.join(process.env.APP_ROOT!, 'resources', 'OpenConverter', 'OpenConverter.exe');
      let args: string[] = ['--transcoder', 'FFMPEG'];
      
      if (options.resolution && options.resolution !== 'original') {
        const resMap: Record<string, string> = {
          '4k': '3840x2160',
          '1080p': '1920x1080',
          '720p': '1280x720',
          '480p': '854x480',
        };
        if (resMap[options.resolution]) {
          args.push('-scale', resMap[options.resolution]);
        }
      }
      
      if (options.startTime) args.push('-ss', options.startTime);
      if (options.endTime) args.push('-to', options.endTime);
      
      // Video Codec
      if (outputFormat === 'mp3') {
        args.push('-v', 'copy'); // maybe skip video? OpenConverter doesn't document -vn
      } else if (outputFormat === 'mp4') {
        args.push('-v', 'libx264');
      } else if (outputFormat === 'webm') {
        args.push('-v', 'libvpx-vp9');
      }
      
      if (options.audioFilters) {
        args.push('-af', options.audioFilters);
      }
      
      if (options.rawArgs && Array.isArray(options.rawArgs)) {
        args.push(...options.rawArgs);
      }
      
      args.push(inputPath, outputPath);
      console.log('Running OpenConverter:', exePath, args);
      
      const child = require('node:child_process').spawn(exePath, args);
      let output = '';
      let errorOut = '';
      
      child.stdout.on('data', (data: Buffer) => {
        const text = data.toString();
        output += text;
        event.sender.send('open-converter-progress', text);
      });
      
      child.stderr.on('data', (data: Buffer) => {
        const text = data.toString();
        errorOut += text;
        event.sender.send('open-converter-progress', text);
      });
      
      child.on('close', (code: number) => {
        if (code === 0 || code === 1) { // sometimes GUI tools exit with 1 on success or we can just check if file exists
          const fs = require('fs');
          if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
            resolve({ success: true, output, outputPath });
          } else {
            resolve({ success: false, error: errorOut || output || `Process exited with code ${code} and output file is missing.` });
          }
        } else {
          resolve({ success: false, error: errorOut || output || `Process exited with code ${code}` });
        }
      });
      
      child.on('error', (err: Error) => {
        resolve({ success: false, error: err.message });
      });
    });
  });

  ipcMain.handle('run-ffmpeg', async (event, inputPath: string, outputFormat: string, options: any) => {
    return new Promise((resolve) => {
      const os = require('os');
      const tempDir = os.tmpdir();
      const outputPath = path.join(tempDir, `ffmpeg_${Date.now()}.${outputFormat}`);
      
      const exePath = path.join(process.env.APP_ROOT!, 'resources', 'OpenConverter', 'ffmpeg.exe');
      
      // Build raw FFmpeg arguments
      let args: string[] = ['-y', '-i', inputPath];
      
      if (options.audioFilters) {
        args.push('-af', options.audioFilters);
      }
      
      if (options.rawArgs && Array.isArray(options.rawArgs)) {
        args.push(...options.rawArgs);
      }
      
      args.push(outputPath);
      console.log('Running FFmpeg:', exePath, args);
      
      const child = require('node:child_process').spawn(exePath, args);
      let output = '';
      let errorOut = '';
      
      // FFmpeg writes its progress to stderr!
      child.stderr.on('data', (data: Buffer) => {
        const text = data.toString();
        errorOut += text;
        event.sender.send('open-converter-progress', text); // reuse the same progress event channel
      });
      
      child.on('close', (code: number) => {
        if (code === 0) {
          const fs = require('fs');
          if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
            resolve({ success: true, output: errorOut, outputPath });
          } else {
            resolve({ success: false, error: `FFmpeg exited with code 0 but output file is missing.` });
          }
        } else {
          resolve({ success: false, error: errorOut || `FFmpeg exited with code ${code}` });
        }
      });
      
      child.on('error', (err: Error) => {
        resolve({ success: false, error: err.message });
      });
    });
  });

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
    win = null;
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  const { protocol, net } = require('electron');
  const { pathToFileURL } = require('url');
  
  protocol.registerFileProtocol('local-resource', (request, callback) => {
    // Strip scheme
    let filePath = request.url.replace(/^local-resource:\/\//, '');
    
    // Fix Windows drive letter mangled by standard: true (e.g., "c/path" -> "c:/path")
    if (/^[a-zA-Z]\//.test(filePath)) {
      filePath = filePath.charAt(0) + ':' + filePath.slice(1);
    } else if (/^\/[a-zA-Z]\//.test(filePath)) {
      filePath = filePath.charAt(1) + ':' + filePath.slice(2);
    }
    
    try { filePath = decodeURIComponent(filePath); } catch (_) {}
    filePath = filePath.replace(/\//g, '\\');
    
    callback({ path: filePath });
  });

  createWindow();
});
