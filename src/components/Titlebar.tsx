import React from 'react';
import type { WindowControls } from '../types';

// Declare the windowControls API injected by preload.ts
declare global {
  interface Window {
    windowControls: WindowControls;
    ipcRenderer: any;
  }
}

export default function Titlebar() {
  const isElectron = window.windowControls !== undefined;

  if (!isElectron) {
    return null; // Don't render in normal web browser mode
  }

  return (
    <div className="h-8 flex justify-between items-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-md select-none z-50 fixed top-0 w-full transition-colors duration-300" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}>
      <div className="flex items-center px-4 space-x-2">
        <img src="/favicon.svg" alt="Icon" className="w-4 h-4 drop-shadow-sm" />
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Image Converter Pro
        </span>
      </div>
    </div>
  );
}
