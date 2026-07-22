import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Layers, FileText, Video, Mic, Download } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../hooks/useTheme';
import { clsx } from 'clsx';

const DESKTOP_LINKS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/converter', label: 'Image Converter', icon: Layers },
  { to: '/pdf-tools', label: 'PDF Tools', icon: FileText },
  { to: '/video-tools', label: 'Video Tools', icon: Video },
  { to: '/audio-tools', label: 'Audio Tools', icon: Mic },
];

export function Sidebar() {
  const { isDark, toggle } = useTheme();

  return (
    <aside className="w-64 h-full bg-slate-50 dark:bg-slate-900 flex flex-col pt-4 transition-colors duration-300">
      {/* Logo */}
      <div className="px-6 mb-8 flex-shrink-0">
        <Link to="/converter" className="flex items-center gap-2 font-display font-bold text-lg hover:opacity-80 transition-opacity">
          <img src="/favicon.svg" alt="Logo" className="w-7 h-7 drop-shadow-sm transition-transform hover:scale-105" />
          <span className="gradient-text">ImgConvert</span>
          <span className="text-[10px] bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-300 px-1.5 py-0.5 rounded font-semibold">APP</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto hide-scrollbar">
        {DESKTOP_LINKS.map(link => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => clsx(
                "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                isActive 
                  ? "bg-primary-500 text-white shadow-md shadow-primary-500/30 scale-[0.98]" 
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white hover:translate-x-1"
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={clsx("transition-transform duration-300", !isActive && "group-hover:scale-110")} />
                  {link.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Tools */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 mt-auto flex-shrink-0">
        <NavLink
          to="/settings"
          className={({ isActive }) => clsx(
            "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
            isActive 
              ? "bg-primary-500 text-white shadow-md shadow-primary-500/30 scale-[0.98]" 
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white hover:translate-x-1"
          )}
        >
          {({ isActive }) => {
            // Import Settings icon locally or just use a generic class since we can't easily add it to the top imports here without a separate replace block.
            // Oh wait, I can just do a multi-replace, or add the import at the top.
            return (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={clsx("transition-transform duration-300", !isActive && "group-hover:rotate-90")}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                Settings
              </>
            );
          }}
        </NavLink>
      </div>
    </aside>
  );
}
