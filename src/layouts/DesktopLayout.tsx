import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { ToastContainer } from '../components/Toast';
import { useToast } from '../hooks/useToast';

// Import all tools directly
import Dashboard from '../pages/Dashboard';
import Converter from '../pages/Converter';
import PdfTools from '../pages/PdfTools';
import VideoTools from '../pages/VideoTools';
import AudioTools from '../pages/AudioTools';
import Downloader from '../pages/Downloader';
import Settings from '../pages/Settings';

export function DesktopLayout() {
  const { toasts, removeToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Redirect root to dashboard
  useEffect(() => {
    if (location.pathname === '/') {
      navigate('/dashboard', { replace: true });
    }
  }, [location.pathname, navigate]);

  const p = location.pathname;

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-2rem)] overflow-hidden bg-slate-50 dark:bg-slate-900">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto custom-sidebar-scrollbar flex flex-col bg-white dark:bg-surface-950 relative rounded-tl-2xl md:border-t md:border-l border-t-0 border-l-0 border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none transition-colors duration-300 pb-16 md:pb-0">
        <div style={{ display: p === '/dashboard' ? 'block' : 'none', height: '100%' }}>
          <Dashboard />
        </div>
        <div style={{ display: p === '/converter' ? 'block' : 'none', height: '100%' }}>
          <Converter />
        </div>
        <div style={{ display: p === '/pdf-tools' ? 'block' : 'none', height: '100%' }}>
          <PdfTools />
        </div>
        <div style={{ display: p === '/video-tools' ? 'block' : 'none', height: '100%' }}>
          <VideoTools />
        </div>
        <div style={{ display: p === '/audio-tools' ? 'block' : 'none', height: '100%' }}>
          <AudioTools />
        </div>
        <div style={{ display: p === '/downloader' ? 'block' : 'none', height: '100%' }}>
          <Downloader />
        </div>
        <div style={{ display: p === '/settings' ? 'block' : 'none', height: '100%' }}>
          <Settings />
        </div>
      </main>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
