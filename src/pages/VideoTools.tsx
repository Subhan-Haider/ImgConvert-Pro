import { useState, useEffect } from 'react';
import { Video, ArrowRight, Download, Trash2, Settings2, RefreshCw } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import { Toggle } from '../components/Toggle';
import { useRecentActivity } from '../hooks/useRecentActivity';

export default function VideoTools() {
  const { toasts, addToast, removeToast } = useToast();
  const notify = (msg: string, type?: 'success' | 'error' | 'info') => addToast(msg, type);
  const { addActivity } = useRecentActivity();

  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [inputUrl, setInputUrl] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<'mp4' | 'webm' | 'gif' | 'avi' | 'mp3' | 'mkv' | 'mov' | 'flv'>('mp4');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputPath, setOutputPath] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  // Advanced Settings
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [muteAudio, setMuteAudio] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkColor, setWatermarkColor] = useState('#ffffff');
  const [resolution, setResolution] = useState('original');
  const [framerate, setFramerate] = useState('original');
  const [speed, setSpeed] = useState('1');
  const [quality, setQuality] = useState(23); // Default CRF for x264 is 23
  const [grayscale, setGrayscale] = useState(false);
  const [flip, setFlip] = useState(false);

  useEffect(() => {
    if (window.windowControls?.onOpenConverterProgress) {
      const cleanup = window.windowControls.onOpenConverterProgress((data: string) => {
        console.log(data);
        const match = data.match(/time=(\d{2}:\d{2}:\d{2}\.\d{2})/);
        if (match) {
           setProgress(p => Math.min(p + 1, 99)); // Faux progress for now
        }
      });
      return cleanup;
    }
  }, []);

  const handleConvert = async () => {
    if (!videoFile) return;
    
    if (!window.windowControls?.runOpenConverter) {
      notify('Native conversion tool is not available in this environment.', 'error');
      return;
    }

    setIsConverting(true);
    setProgress(0);
    setOutputUrl(null);

    try {
      const inputPath = window.windowControls?.getPathForFile 
        ? window.windowControls.getPathForFile(videoFile)
        : (videoFile as any).path;

      if (!inputPath) {
        throw new Error("Could not determine file path. Please ensure you are running the desktop app.");
      }
      
      let rawArgs: string[] = [];
      let vfFilters: string[] = [];
      let afFilters: string[] = [];

      // Time clipping
      if (startTime) rawArgs.push('-ss', startTime);
      if (endTime) rawArgs.push('-to', endTime);

      // Video Filters
      if (resolution && resolution !== 'original') {
        const resMap: Record<string, string> = {
          '4k': '3840x2160', '1080p': '1920x1080', '720p': '1280x720', '480p': '854x480',
        };
        if (resMap[resolution]) vfFilters.push(`scale=${resMap[resolution]}`);
      }

      if (grayscale) vfFilters.push('format=gray');
      if (flip) vfFilters.push('hflip');

      if (speed && speed !== '1') {
        const speedNum = parseFloat(speed);
        if (!isNaN(speedNum) && speedNum > 0) {
          vfFilters.push(`setpts=${(1 / speedNum).toFixed(4)}*PTS`);
          if (!muteAudio) afFilters.push(`atempo=${speedNum}`);
        }
      }

      if (watermarkText) {
        // We use a basic font that exists on windows, or just rely on the default font if it's not found.
        // It's safer to just provide the text, x, y, and fontsize. FFmpeg usually falls back gracefully.
        const escapedText = watermarkText.replace(/'/g, "\\'").replace(/:/g, '\\:');
        vfFilters.push(`drawtext=text='${escapedText}':fontcolor=${watermarkColor}:fontsize=(h/15):x=(w-text_w)/2:y=(h-text_h)-20:shadowcolor=black:shadowx=2:shadowy=2`);
      }

      if (framerate && framerate !== 'original') {
        rawArgs.push('-r', framerate);
      }

      // Audio Options
      if (muteAudio || outputFormat === 'gif') {
        rawArgs.push('-an');
      } else if (afFilters.length > 0) {
        rawArgs.push('-af', afFilters.join(','));
      }

      // Format-specific encoding
      if (['mp4', 'mkv', 'mov', 'flv'].includes(outputFormat)) {
        rawArgs.push(
          '-c:v', 'libx264', 
          '-preset', 'fast', 
          '-crf', quality.toString(),
          '-pix_fmt', 'yuv420p',
          '-movflags', '+faststart'
        );
        if (!muteAudio && !afFilters.some(f => f.includes('atempo'))) {
           // We might already have audio filters, but we need to specify aac codec.
           rawArgs.push('-c:a', 'aac', '-b:a', '128k');
        } else if (!muteAudio) {
           rawArgs.push('-c:a', 'aac');
        }

      } else if (outputFormat === 'webm') {
        rawArgs.push('-c:v', 'libvpx-vp9', '-crf', quality.toString(), '-b:v', '0');
      } else if (outputFormat === 'avi') {
        rawArgs.push('-c:v', 'mpeg4', '-vtag', 'xvid', '-qscale:v', Math.max(1, Math.floor(quality / 5)).toString());
      }

      // Compile Video Filter String
      let vfStr = vfFilters.join(',');
      if (outputFormat === 'gif') {
        let gifStr = vfStr ? `${vfStr},` : '';
        if (!vfFilters.some(f => f.startsWith('scale='))) gifStr += 'scale=480:-1:flags=lanczos,';
        gifStr += 'split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse';
        rawArgs.push('-filter_complex', gifStr);
      } else if (vfStr) {
        rawArgs.push('-vf', vfStr);
      }

      const options = { rawArgs };
      
      const result = await window.windowControls.runFfmpeg([inputPath, outputFormat, options] as any);
      
      if (result.success && result.outputPath) {
        setProgress(100);
        setOutputPath(result.outputPath);

        // We use the base64 -> Blob approach to guarantee perfect playback, 
        // bypassing all Chromium custom protocol / CORS / Range Request bugs.
        try {
          const fileData = await window.windowControls.readFileBase64(result.outputPath);
          if (fileData.success && fileData.data) {
            const byteCharacters = atob(fileData.data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: fileData.mimeType || 'video/mp4' });
            
            if (outputUrl && outputUrl.startsWith('blob:')) {
              URL.revokeObjectURL(outputUrl);
            }
            setOutputUrl(URL.createObjectURL(blob));
          } else {
             // Fallback
             const forwardSlashPath = result.outputPath.replace(/\\/g, '/');
             setOutputUrl(`local-resource:///${forwardSlashPath}`);
          }
        } catch (e) {
          const forwardSlashPath = result.outputPath.replace(/\\/g, '/');
          setOutputUrl(`local-resource:///${forwardSlashPath}`);
        }

        notify('Conversion completed natively!', 'success');
        
        // Add to recent activity if possible
        try {
          // Attempt to generate a thumbnail or handle recent activity...
          addActivity(
            `converted.${outputFormat}`,
            'Video Tools',
            result.outputPath,
            videoFile
          );
        } catch (e) {
          console.error(e);
        }
      } else {
        throw new Error(result.error || 'Native conversion failed');
      }
    } catch (error: any) {
      console.error(error);
      notify(`Conversion failed: ${error.message}`, 'error');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-100 dark:bg-blue-500/20 rounded-xl text-blue-600 dark:text-blue-400">
          <Video className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Video Converter</h1>
          <p className="text-slate-500 dark:text-slate-400">Convert videos locally in your browser using WebAssembly</p>
        </div>
      </div>

      <a href="https://media.subhan.tech/" target="_blank" rel="noopener noreferrer" className="block w-full p-4 mb-8 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-2xl hover:bg-blue-500/20 transition-all group">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base md:text-lg">Need to download videos?</h3>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">Try our Universal Media Downloader for YouTube, TikTok, and more.</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-blue-500 group-hover:translate-x-1 transition-transform" />
        </div>
      </a>

      <Card className="p-8 border border-slate-200 dark:border-white/5 bg-white/70 dark:bg-slate-900/50 backdrop-blur">
        {!videoFile ? (
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-12 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <input
              type="file"
              accept="video/*"
              className="hidden"
              id="video-upload"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  if (inputUrl && inputUrl.startsWith('blob:')) URL.revokeObjectURL(inputUrl);
                  setVideoFile(file);
                  // Using URL.createObjectURL creates a native blob pointer to the File object.
                  // This is 100% bug-free for video playback and avoids all IPC custom protocol bugs.
                  setInputUrl(URL.createObjectURL(file));
                  addActivity(file.name, 'Video Tools', '/video-tools', file);
                }
              }}
            />
            <label htmlFor="video-upload" className="cursor-pointer flex flex-col items-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4">
                <Video className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Select Video File</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">Up to 2GB max size recommended</p>
            </label>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-4">
              <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
                {inputUrl && (
                  <video 
                    src={inputUrl}
                    controls 
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-200">{videoFile.name}</p>
                    <p className="text-xs text-slate-500">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button onClick={() => { 
                  setVideoFile(null); 
                  if (inputUrl) URL.revokeObjectURL(inputUrl);
                  setInputUrl(null);
                  setOutputUrl(null); 
                }} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target Format</label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as any)}
                  className="w-full h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500"
                >
                  <option value="mp4">MP4 (H.264)</option>
                  <option value="webm">WebM (VP8/9)</option>
                  <option value="avi">AVI</option>
                  <option value="mkv">MKV (Matroska)</option>
                  <option value="mov">MOV (QuickTime)</option>
                  <option value="flv">FLV (Flash Video)</option>
                  <option value="mp3">Audio Only (MP3)</option>
                  <option value="gif">Animated GIF</option>
                </select>
              </div>

              <Button
                variant="primary"
                className="w-full h-12 text-base font-bold shadow-lg shadow-blue-500/25"
                onClick={handleConvert}
                disabled={isConverting || isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2"><RefreshCw className="w-5 h-5 animate-spin" /> Loading Engine...</span>
                ) : isConverting ? (
                  <span className="flex items-center gap-2"><RefreshCw className="w-5 h-5 animate-spin" /> Processing {Math.round(progress)}%</span>
                ) : (
                  <span className="flex items-center gap-2">Start Conversion <ArrowRight className="w-5 h-5" /></span>
                )}
              </Button>
            </div>
            
            {(resolution !== 'original' || framerate !== 'original' || speed !== '1' || grayscale || flip) && (
              <p className="mt-4 text-xs text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 p-3 rounded-lg border border-amber-200 dark:border-amber-500/20">
                ⚠️ <strong>Note:</strong> You have active video filters (like Mirror, Resolution, or Speed). Processing this requires a full video re-encode which takes significantly longer in a browser. For instant processing, use original settings!
              </p>
            )}

            {/* Advanced Settings Toggle */}
            <div className="flex items-center justify-between mt-4">
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-500 transition-colors"
              >
                <Settings2 className="w-4 h-4" />
                {showAdvanced ? 'Hide Advanced Settings' : 'Show Advanced Settings'}
              </button>
            </div>

            {/* Advanced Settings Panel */}
            {showAdvanced && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-white/5 animate-fade-in">
                
                {/* Mute Audio */}
                <div className="flex items-center justify-between col-span-1 md:col-span-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Mute Audio</h4>
                    <p className="text-xs text-slate-500">Remove audio track from video</p>
                  </div>
                  <Toggle id="muteAudio" checked={muteAudio} onChange={setMuteAudio} />
                </div>

                {/* Trimming */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Start Time (sec or HH:MM:SS)</label>
                  <input
                    type="text"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    placeholder="e.g. 00:00:10"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">End Time (sec or HH:MM:SS)</label>
                  <input
                    type="text"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    placeholder="e.g. 00:01:30"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Resolution */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Resolution</label>
                  <select
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500"
                  >
                    <option value="original">Original</option>
                    <option value="1080p">1080p (1920x1080)</option>
                    <option value="720p">720p (1280x720)</option>
                    <option value="480p">480p (854x480)</option>
                  </select>
                </div>

                {/* Framerate */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Framerate (FPS)</label>
                  <select
                    value={framerate}
                    onChange={(e) => setFramerate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500"
                  >
                    <option value="original">Original</option>
                    <option value="60">60 FPS</option>
                    <option value="30">30 FPS</option>
                    <option value="24">24 FPS</option>
                  </select>
                </div>

                {/* Video Speed */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Playback Speed</label>
                  <select
                    value={speed}
                    onChange={(e) => setSpeed(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500"
                  >
                    <option value="0.5">0.5x (Slow Motion)</option>
                    <option value="1">1x (Normal Speed)</option>
                    <option value="1.5">1.5x (Fast)</option>
                    <option value="2">2x (Fast Forward)</option>
                  </select>
                </div>

                {/* Compression Quality (CRF) */}
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Compression Quality (CRF: {quality})</label>
                    <span className="text-xs text-slate-500">{quality <= 18 ? 'High Quality / Large File' : quality >= 28 ? 'Low Quality / Small File' : 'Balanced'}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="51"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Lossless (0)</span>
                    <span>Worst (51)</span>
                  </div>
                </div>

                {/* Grayscale Filter */}
                <div className="flex items-center justify-between col-span-1 md:col-span-2 mt-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Grayscale (B&W)</h4>
                    <p className="text-xs text-slate-500">Convert the video to black and white</p>
                  </div>
                  <Toggle id="grayscale" checked={grayscale} onChange={setGrayscale} />
                </div>

                {/* Flip Video */}
                <div className="flex items-center justify-between col-span-1 md:col-span-2 mt-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Mirror Video (Flip)</h4>
                    <p className="text-xs text-slate-500">Flip the video horizontally</p>
                  </div>
                  <Toggle id="flip" checked={flip} onChange={setFlip} />
                </div>

                {/* Watermark Section */}
                <div className="pt-4 border-t border-slate-200 dark:border-white/5 space-y-4 col-span-1 md:col-span-2">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Type className="w-4 h-4 text-blue-500" /> Custom Watermark
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Watermark Text</label>
                      <input
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        placeholder="e.g. @MyChannel"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500 mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Text Color</label>
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="color"
                          value={watermarkColor}
                          onChange={(e) => setWatermarkColor(e.target.value)}
                          className="w-10 h-10 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl cursor-pointer"
                        />
                        <span className="text-sm text-slate-500 font-mono">{watermarkColor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isConverting && (
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden mt-4">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                ></div>
              </div>
            )}

            {outputUrl && (
              <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-500/20 rounded-2xl animate-fade-in text-center">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Conversion Successful!</h3>
                <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700 mb-6">
                  {outputFormat === 'mp3' ? (
                    <div className="flex items-center justify-center h-full bg-slate-100 dark:bg-slate-800 p-8">
                      <audio src={outputUrl} controls className="w-full" />
                    </div>
                  ) : outputFormat === 'gif' ? (
                    <div className="flex items-center justify-center h-full bg-slate-100 dark:bg-slate-800 p-4">
                      <img src={outputUrl} alt="Converted GIF" className="max-w-full max-h-full object-contain rounded-lg" />
                    </div>
                  ) : ['mp4', 'webm', 'mov'].includes(outputFormat) ? (
                    <video 
                      src={outputUrl} 
                      controls 
                      className="w-full h-full object-contain"
                      onError={(e) => console.error("Video player error:", e.currentTarget.error)}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full bg-slate-100 dark:bg-slate-800 p-8 text-center">
                      <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-3">
                        <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">Preview not supported in-app</h4>
                      <p className="text-xs text-slate-500 max-w-sm">
                        Chromium does not support playing {outputFormat.toUpperCase()} video containers natively. Open or save the file to play it on your machine!
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  {window.windowControls ? (
                    <>
                      <Button variant="secondary" className="w-full sm:w-auto" onClick={() => {
                        if (outputPath) window.windowControls.showItemInFolder(outputPath);
                      }}>
                        <svg className="w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                        Open Folder
                      </Button>
                      <Button variant="primary" className="w-full sm:w-auto" onClick={async () => {
                        if (outputPath && window.windowControls && 'saveFile' in window.windowControls) {
                          const savedPath = await window.windowControls.saveFile(outputPath, `converted.${outputFormat}`);
                          if (savedPath) notify('File saved successfully!', 'success');
                        } else {
                          // Fallback for browser
                          const a = document.createElement('a');
                          a.href = outputUrl;
                          a.download = `converted.${outputFormat}`;
                          a.click();
                        }
                      }}>
                        <Download className="w-4 h-4 mr-2" />
                        Save As...
                      </Button>
                    </>
                  ) : (
                    <Button variant="primary" className="w-full sm:w-auto" onClick={() => {
                      const a = document.createElement('a');
                      a.href = outputUrl;
                      a.download = `converted.${outputFormat}`;
                      a.click();
                    }}>
                      <Download className="w-4 h-4 mr-2" />
                      Download File
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
