import { useState, useEffect } from 'react';
import { Palette, Settings2, Save } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { clsx } from 'clsx';
import { Toggle } from '../components/Toggle';
import { Card } from '../components/Card';
import { FormatSelector } from '../components/FormatSelector';
import { Button } from '../components/Button';
import { useToast } from '../hooks/useToast';
import { DEFAULT_SETTINGS } from '../types';

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'defaults', label: 'Export Defaults', icon: Save },
  { id: 'advanced', label: 'Advanced', icon: Settings2 },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('appearance');
  const { isDark, toggle } = useTheme();
  const { addToast } = useToast();

  const [defaults, setDefaults] = useState(DEFAULT_SETTINGS);
  const [hardwareAccel, setHardwareAccel] = useState(true);
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [uiAnimations, setUiAnimations] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('imgcon_defaults');
      if (stored) {
        setDefaults({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      }
      const accel = localStorage.getItem('imgcon_hw_accel');
      if (accel !== null) setHardwareAccel(accel === 'true');
      
      const update = localStorage.getItem('imgcon_auto_update');
      if (update !== null) setAutoUpdate(update === 'true');

      const anims = localStorage.getItem('imgcon_ui_anims');
      if (anims !== null) setUiAnimations(anims === 'true');

      const compact = localStorage.getItem('imgcon_compact');
      if (compact !== null) setCompactMode(compact === 'true');
    } catch (e) {}
  }, []);

  const saveDefaults = () => {
    localStorage.setItem('imgcon_defaults', JSON.stringify(defaults));
    addToast('Default settings saved successfully', 'success');
  };

  const toggleAccel = (v: boolean) => {
    setHardwareAccel(v);
    localStorage.setItem('imgcon_hw_accel', String(v));
    addToast('Hardware acceleration updated. Restart required.', 'info');
  };

  const toggleUpdate = (v: boolean) => {
    setAutoUpdate(v);
    localStorage.setItem('imgcon_auto_update', String(v));
    addToast('Auto-update preference saved', 'success');
  };

  const toggleAnimations = (v: boolean) => {
    setUiAnimations(v);
    localStorage.setItem('imgcon_ui_anims', String(v));
    if (v) {
      document.documentElement.classList.remove('disable-animations');
    } else {
      document.documentElement.classList.add('disable-animations');
    }
  };

  const toggleCompact = (v: boolean) => {
    setCompactMode(v);
    localStorage.setItem('imgcon_compact', String(v));
    if (v) {
      document.documentElement.classList.add('compact-mode');
    } else {
      document.documentElement.classList.remove('compact-mode');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full animate-fade-in bg-white dark:bg-surface-950">
      
      {/* ── Left: Settings Sidebar ─────────────────────────────────── */}
      <div className="w-full lg:w-[240px] flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 p-6 flex flex-col gap-2 min-h-0">
        <h1 className="font-display font-bold text-2xl mb-6">Settings</h1>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap",
                  isActive 
                    ? "bg-primary-500/10 text-primary-600 dark:text-primary-400" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                )}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* ── Right: Settings Content ─────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto custom-sidebar-scrollbar p-6 lg:p-10 min-h-0">
        <div className="max-w-2xl">
          {activeTab === 'appearance' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-semibold mb-1 text-slate-900 dark:text-white">Theme Preferences</h2>
                <p className="text-sm text-slate-500 mb-6">Customize the look and feel of the application.</p>
              </div>
              
              <Card>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">Dark Mode</h3>
                      <p className="text-sm text-slate-500">Switch between light and dark theme.</p>
                    </div>
                    <Toggle id="dark-mode" checked={isDark} onChange={toggle} />
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">UI Animations</h3>
                      <p className="text-sm text-slate-500">Enable smooth transitions and micro-animations.</p>
                    </div>
                    <Toggle id="ui-animations" checked={uiAnimations} onChange={toggleAnimations} />
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">Compact Mode</h3>
                      <p className="text-sm text-slate-500">Reduce padding and margin for higher information density.</p>
                    </div>
                    <Toggle id="compact-mode" checked={compactMode} onChange={toggleCompact} />
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'defaults' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-semibold mb-1 text-slate-900 dark:text-white">Export Defaults</h2>
                <p className="text-sm text-slate-500 mb-6">Set your preferred default conversion formats and behaviors.</p>
              </div>
              
              <Card>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white mb-3">Default Output Format</h3>
                    <FormatSelector 
                      value={defaults.outputFormat} 
                      onChange={f => setDefaults(prev => ({ ...prev, outputFormat: f }))} 
                    />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium text-slate-900 dark:text-white">Default Quality</span>
                      <span className="text-primary-600 dark:text-primary-400 font-semibold">{defaults.quality}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" max="100" 
                      value={defaults.quality}
                      onChange={e => setDefaults(prev => ({ ...prev, quality: Number(e.target.value) }))}
                      className="w-full h-1.5 rounded-full accent-primary-500" 
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-3">Default Resize Mode</h3>
                    <select
                      value={defaults.resizeMode}
                      onChange={e => setDefaults(prev => ({ ...prev, resizeMode: e.target.value as any }))}
                      className="w-full bg-slate-50 dark:bg-surface-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white"
                    >
                      <option value="none">Original Size</option>
                      <option value="custom">Custom Size (Pad with Background)</option>
                      <option value="fit">Fit within Bounds (No Padding)</option>
                      <option value="fill">Fill (Crop)</option>
                    </select>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="flex items-center justify-between bg-slate-50 dark:bg-surface-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700/50">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Keep Aspect Ratio</span>
                        <Toggle id="keep-aspect" checked={defaults.keepAspectRatio} onChange={v => setDefaults(prev => ({ ...prev, keepAspectRatio: v }))} />
                      </div>
                      <div className="flex items-center justify-between bg-slate-50 dark:bg-surface-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700/50">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Auto Crop</span>
                        <Toggle id="auto-crop" checked={defaults.autoCrop} onChange={v => setDefaults(prev => ({ ...prev, autoCrop: v }))} />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-4">Default Enhancements</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs mb-1 text-slate-500">
                          <span>Brightness</span>
                          <span>{defaults.brightness}%</span>
                        </div>
                        <input type="range" min="0" max="200" value={defaults.brightness} onChange={e => setDefaults(prev => ({ ...prev, brightness: Number(e.target.value) }))} className="w-full h-1.5 rounded-full accent-primary-500" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1 text-slate-500">
                          <span>Contrast</span>
                          <span>{defaults.contrast}%</span>
                        </div>
                        <input type="range" min="0" max="200" value={defaults.contrast} onChange={e => setDefaults(prev => ({ ...prev, contrast: Number(e.target.value) }))} className="w-full h-1.5 rounded-full accent-primary-500" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1 text-slate-500">
                          <span>Saturation</span>
                          <span>{defaults.saturation}%</span>
                        </div>
                        <input type="range" min="0" max="200" value={defaults.saturation} onChange={e => setDefaults(prev => ({ ...prev, saturation: Number(e.target.value) }))} className="w-full h-1.5 rounded-full accent-primary-500" />
                      </div>
                      <div className="flex justify-end mt-2">
                        <Button variant="ghost" size="sm" onClick={() => setDefaults(prev => ({ ...prev, brightness: 100, contrast: 100, saturation: 100 }))} className="text-xs">
                          Reset Enhancements
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-3">Default Background Color</h3>
                    <div className="flex gap-2">
                      {['transparent', '#ffffff', '#000000', '#f8fafc', '#0f172a'].map(color => (
                        <button
                          key={color}
                          onClick={() => setDefaults(prev => ({ ...prev, backgroundColor: color }))}
                          className={clsx(
                            "w-8 h-8 rounded-full border shadow-sm transition-transform hover:scale-110 flex items-center justify-center",
                            defaults.backgroundColor === color ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-slate-900' : 'border-slate-200 dark:border-slate-700'
                          )}
                          style={{ background: color === 'transparent' ? 'repeating-conic-gradient(#cbd5e1 0% 25%, transparent 0% 50%) 50% / 8px 8px' : color }}
                          title={color === 'transparent' ? 'Transparent' : color}
                        />
                      ))}
                      <div className="flex-1 ml-2">
                        <input
                          type="text"
                          value={defaults.backgroundColor}
                          onChange={e => setDefaults(prev => ({ ...prev, backgroundColor: e.target.value }))}
                          className="w-full bg-slate-50 dark:bg-surface-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white"
                          placeholder="#hex or color name"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-slate-900 dark:text-white">Default Watermark</h3>
                        <p className="text-sm text-slate-500">Automatically apply this watermark to all exports.</p>
                      </div>
                      <Toggle id="default-watermark" checked={defaults.addWatermark} onChange={v => setDefaults(prev => ({ ...prev, addWatermark: v }))} />
                    </div>
                    {defaults.addWatermark && (
                      <div className="space-y-3 animate-fade-in pl-1">
                        <input type="text" value={defaults.watermarkText} placeholder="Watermark Text"
                          onChange={e => setDefaults(prev => ({ ...prev, watermarkText: e.target.value }))}
                          className="w-full bg-slate-50 dark:bg-surface-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white" />
                        <div className="grid grid-cols-2 gap-3">
                          <select value={defaults.watermarkPosition} onChange={e => setDefaults(prev => ({ ...prev, watermarkPosition: e.target.value as any }))}
                            className="w-full bg-slate-50 dark:bg-surface-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white">
                            <option value="center">Center</option>
                            <option value="bottom-right">Bottom Right</option>
                            <option value="bottom-left">Bottom Left</option>
                          </select>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Opacity:</span>
                            <input type="range" min="10" max="100" value={defaults.watermarkOpacity} onChange={e => setDefaults(prev => ({ ...prev, watermarkOpacity: Number(e.target.value) }))} className="w-full h-1.5 rounded-full accent-primary-500" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-3">Storage & Save</h3>
                    {(window as any).windowControls ? (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Default Save Folder</label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            readOnly 
                            value={defaults.defaultExportPath || ''} 
                            placeholder="Ask me where to save every time"
                            className="flex-1 bg-slate-50 dark:bg-surface-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white truncate cursor-default focus:outline-none"
                          />
                          <Button 
                            variant="secondary"
                            onClick={async () => {
                              const path = await (window as any).windowControls.selectDirectory();
                              if (path) {
                                setDefaults(prev => ({ ...prev, defaultExportPath: path }));
                              }
                            }}
                          >
                            Browse...
                          </Button>
                          {defaults.defaultExportPath && (
                            <Button 
                              variant="ghost" 
                              onClick={() => setDefaults(prev => ({ ...prev, defaultExportPath: undefined }))}
                              className="text-red-500 px-2"
                              title="Clear default folder"
                            >
                              X
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">If set, converted files will be automatically saved here without prompting.</p>
                      </div>
                    ) : (
                      <p className="text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-200 dark:border-amber-800/30">
                        Default save folders are only available in the Desktop App version. Web browsers require manual saving.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">Remove EXIF Metadata</h3>
                      <p className="text-sm text-slate-500">Automatically strip location and camera data for privacy.</p>
                    </div>
                    <Toggle id="strip-metadata" checked={defaults.removeMetadata} onChange={v => setDefaults(prev => ({ ...prev, removeMetadata: v }))} />
                  </div>
                </div>
              </Card>

              <div className="flex justify-end pt-4">
                <Button onClick={saveDefaults} className="px-6 py-2 shadow-md">
                  <Save size={16} /> Save Defaults
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-lg font-semibold mb-1 text-slate-900 dark:text-white">Advanced Settings</h2>
                <p className="text-sm text-slate-500 mb-6">System and performance configurations.</p>
              </div>
              
              <Card>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">Hardware Acceleration</h3>
                      <p className="text-sm text-slate-500">Use GPU to speed up image processing and rendering.</p>
                    </div>
                    <Toggle id="hw-accel" checked={hardwareAccel} onChange={toggleAccel} />
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">Automatic Updates</h3>
                      <p className="text-sm text-slate-500">Check for application updates silently in the background.</p>
                    </div>
                    <Toggle id="auto-update" checked={autoUpdate} onChange={toggleUpdate} />
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <div>
                      <h3 className="font-medium text-slate-900 dark:text-white">Share Usage Analytics</h3>
                      <p className="text-sm text-slate-500">Help improve the app by sending anonymous crash reports.</p>
                    </div>
                    <Toggle id="share-analytics" checked={false} onChange={() => addToast('Analytics are currently disabled for this build.', 'info')} />
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50">
                    <h3 className="font-medium text-slate-900 dark:text-white mb-2">Storage & Cache</h3>
                    <p className="text-sm text-slate-500 mb-4">Clear locally cached temporary files from image processing.</p>
                    <Button onClick={() => {
                      localStorage.clear();
                      addToast('Local cache and settings cleared. Please restart the app.', 'success');
                    }} variant="secondary" className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 border-red-200 dark:border-red-900/50">
                      Clear Local Cache
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
