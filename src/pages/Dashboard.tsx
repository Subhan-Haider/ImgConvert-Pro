import { Link } from 'react-router-dom';
import { Layers, FileText, Video, Mic, Clock, ArrowRight, Activity, X, Download } from 'lucide-react';
import { useRecentActivity } from '../hooks/useRecentActivity';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

const TOOLS = [
  { id: 'converter', label: 'Image Converter', path: '/converter', icon: Layers, color: 'from-blue-500 to-indigo-600', text: 'text-blue-500' },
  { id: 'pdf-tools', label: 'PDF Tools', path: '/pdf-tools', icon: FileText, color: 'from-rose-500 to-pink-600', text: 'text-rose-500' },
  { id: 'video-tools', label: 'Video Tools', path: '/video-tools', icon: Video, color: 'from-emerald-500 to-teal-600', text: 'text-emerald-500' },
  { id: 'audio-tools', label: 'Audio Tools', path: '/audio-tools', icon: Mic, color: 'from-violet-500 to-purple-600', text: 'text-violet-500' },
];

export default function Dashboard() {
  const { activity, clearActivity } = useRecentActivity();

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      
      {/* Welcome Hero */}
      <div className="mb-10 p-8 rounded-3xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-xl shadow-primary-500/20 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-black mb-2">Welcome to ImgConvert Pro</h1>
          <p className="text-primary-100 max-w-xl">
            Your all-in-one local media workstation. Select a tool below to start processing your files entirely privately on your device.
          </p>
        </div>
      </div>

      {/* Quick Tools */}
      <div className="mb-12">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-slate-400" /> Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.id} to={tool.path} className="group block">
                <Card className="p-5 border border-slate-200 dark:border-white/5 bg-white/70 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 backdrop-blur transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} text-white flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-1">{tool.label}</h3>
                  <div className="flex items-center text-xs font-medium text-slate-400 group-hover:text-primary-500 transition-colors">
                    Open Tool <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-slate-400" /> Recent Activity
          </h2>
          {activity.length > 0 && (
            <button onClick={clearActivity} className="text-xs text-slate-500 hover:text-red-500 font-medium px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              Clear History
            </button>
          )}
        </div>
        
        {activity.length === 0 ? (
          <div className="p-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center">
            <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-slate-600 dark:text-slate-300 font-medium">No recent activity</h3>
            <p className="text-slate-400 text-sm mt-1">Files you process will appear here for quick access.</p>
          </div>
        ) : (
          <Card className="overflow-hidden border border-slate-200 dark:border-white/5 bg-white/70 dark:bg-slate-900/50 backdrop-blur">
            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {activity.map((item) => {
                const toolInfo = TOOLS.find(t => t.label === item.toolName) || TOOLS[0];
                const Icon = toolInfo.icon;
                
                return (
                  <div key={item.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors group">
                    <Link to={item.toolPath} className="flex items-center gap-4 flex-1">
                      {item.thumbnailBase64 ? (
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <img src={item.thumbnailBase64} alt="thumbnail" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className={`p-2 rounded-lg bg-slate-100 dark:bg-slate-800 ${toolInfo.text} shrink-0`}>
                          <Icon className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate max-w-[200px] md:max-w-md">
                          {item.fileName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.toolName} &bull; {new Date(item.timestamp).toLocaleDateString()} at {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </Link>
                    
                    <div className="flex items-center gap-2">
                      {item.filePath && window.windowControls && (
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            window.windowControls!.showItemInFolder(item.filePath!);
                          }}
                          className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                          title="Open folder"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                        </button>
                      )}
                      <Link to={item.toolPath} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>

    </div>
  );
}
