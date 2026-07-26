import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Layers, FileText, Video, Mic } from 'lucide-react';

import { clsx } from 'clsx';

const DESKTOP_LINKS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/converter', label: 'Image Converter', icon: Layers },
  { to: '/pdf-tools', label: 'PDF Tools', icon: FileText },
  { to: '/video-tools', label: 'Video Tools', icon: Video },
  { to: '/audio-tools', label: 'Audio Tools', icon: Mic },
];

export function Sidebar() {


  return (
    <aside className="fixed bottom-0 w-full h-16 md:static md:w-64 md:h-full bg-slate-50 dark:bg-slate-900 flex flex-row md:flex-col pt-0 md:pt-4 transition-colors duration-300 border-t md:border-t-0 border-slate-200 dark:border-slate-800 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] md:shadow-none dark:shadow-none">
      {/* Logo */}
      <div className="hidden md:flex px-6 mb-8 flex-shrink-0">
        <Link to="/converter" className="flex items-center gap-2 font-display font-bold text-lg hover:opacity-80 transition-opacity">
          <img src="/favicon.svg" alt="Logo" className="w-7 h-7 drop-shadow-sm transition-transform hover:scale-105" />
          <span className="gradient-text">ImgConvert</span>
          <span className="text-[10px] bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-300 px-1.5 py-0.5 rounded font-semibold">APP</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-2 md:px-3 flex flex-row md:flex-col items-center md:items-stretch gap-1 md:gap-0 md:space-y-1 overflow-x-auto overflow-y-hidden md:overflow-x-hidden md:overflow-y-auto hide-scrollbar py-2 md:py-0">
        {DESKTOP_LINKS.map(link => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => clsx(
                "group flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 px-2 md:px-3 py-1.5 md:py-2.5 rounded-xl text-[10px] md:text-sm font-medium transition-all duration-300 min-w-[4rem] md:min-w-0",
                isActive 
                  ? "bg-primary-500 text-white shadow-md shadow-primary-500/30 md:scale-[0.98]" 
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white md:hover:translate-x-1"
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={clsx("transition-transform duration-300", !isActive && "group-hover:scale-110", "w-5 h-5 md:w-[18px] md:h-[18px]")} />
                  <span className="hidden md:inline">{link.label}</span>
                  <span className="md:hidden text-[9px] font-semibold truncate w-full text-center">{link.label.split(' ')[0]}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Tools */}
      <div className="p-2 md:p-4 md:border-t border-slate-200 dark:border-slate-800 md:mt-auto flex-shrink-0 flex items-center justify-center">
        <NavLink
          to="/settings"
          className={({ isActive }) => clsx(
            "group flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 px-2 md:px-3 py-1.5 md:py-2.5 rounded-xl text-[10px] md:text-sm font-medium transition-all duration-300 min-w-[4rem] md:min-w-0",
            isActive 
              ? "bg-primary-500 text-white shadow-md shadow-primary-500/30 md:scale-[0.98]" 
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white md:hover:translate-x-1"
          )}
        >
          {({ isActive }) => {
            return (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={clsx("transition-transform duration-300 w-5 h-5 md:w-[18px] md:h-[18px]", !isActive && "group-hover:rotate-90")}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                <span className="hidden md:inline">Settings</span>
                <span className="md:hidden text-[9px] font-semibold truncate w-full text-center">Settings</span>
              </>
            );
          }}
        </NavLink>
      </div>
    </aside>
  );
}
