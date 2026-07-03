import { useState, useRef, useEffect } from 'react';
import { Video, ArrowRight, Play, Download, Trash2, Settings2, RefreshCw } from 'lucide-react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import { Toggle } from '../components/Toggle';

export default function VideoTools() {
  const { toasts, addToast, removeToast } = useToast();
  const notify = (msg: string, type?: 'success' | 'error' | 'info') => addToast(msg, type);

  const [loaded, setLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const ffmpegRef = useRef(new FFmpeg());
  const [progress, setProgress] = useState(0);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [outputFormat, setOutputFormat] = useState<'mp4' | 'webm' | 'gif' | 'avi' | 'mp3' | 'mkv' | 'mov' | 'flv'>('mp4');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  // Advanced Settings
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [muteAudio, setMuteAudio] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [resolution, setResolution] = useState('original');
  const [framerate, setFramerate] = useState('original');
  const [speed, setSpeed] = useState('1');
  const [quality, setQuality] = useState(23); // Default CRF for x264 is 23
  const [grayscale, setGrayscale] = useState(false);
  const [flip, setFlip] = useState(false);

  const loadFfmpeg = async () => {
    setIsLoading(true);
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
    const ffmpeg = ffmpegRef.current;
    
    ffmpeg.on('log', ({ message }) => {
      console.log(message);
    });

    ffmpeg.on('progress', ({ progress }) => {
      setProgress(progress * 100);
    });

    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
      setLoaded(true);
      notify('FFmpeg Loaded Successfully', 'success');
    } catch (e) {
      console.error(e);
      notify('Failed to load FFmpeg. Check your connection or browser support.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConvert = async () => {
    if (!videoFile) return;
    if (!loaded) await loadFfmpeg();

    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg.loaded) return;

    setIsConverting(true);
    setProgress(0);
    setOutputUrl(null);

    const ext = videoFile.name.split('.').pop() || 'mp4';
    const inputName = `input.${ext}`;
    const outputName = `output.${outputFormat}`;

    try {
      await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

      let args: string[] = [];

      if (startTime) {
        args.push('-ss', startTime);
      }
      if (endTime) {
        args.push('-to', endTime);
      }

      args.push('-i', inputName);

      if (outputFormat === 'mp3') {
        args.push('-vn'); // Disable video
        args.push('-q:a', '2'); // High quality audio
      } else if (muteAudio && outputFormat !== 'gif') {
        args.push('-an');
      }

      let vfFilters: string[] = [];
      let afFilters: string[] = [];
      
      // Speed adjustments
      if (speed !== '1') {
        if (outputFormat !== 'mp3') {
          vfFilters.push(`setpts=${1 / parseFloat(speed)}*PTS`);
        }
        if (outputFormat !== 'gif' && !muteAudio) {
          afFilters.push(`atempo=${speed}`);
        }
      }

      // Grayscale
      if (grayscale && outputFormat !== 'mp3') {
        vfFilters.push('format=gray');
      }

      // Flip Horizontal
      if (flip && outputFormat !== 'mp3') {
        vfFilters.push('hflip');
      }

      if (afFilters.length > 0) {
        args.push('-filter:a', afFilters.join(','));
      }

      const needsVideoReencode = (resolution !== 'original' || framerate !== 'original' || speed !== '1' || grayscale || flip || outputFormat === 'gif' || ext !== outputFormat);
      const needsAudioReencode = (speed !== '1' || ext !== outputFormat);

      // Quality & Speed
      if (needsVideoReencode && outputFormat !== 'gif' && outputFormat !== 'mp3') {
        args.push('-crf', quality.toString());
        // For MP4/H.264 and similar, use ultrafast preset to drastically speed up browser WASM processing
        args.push('-preset', 'ultrafast');
      }

      if (resolution !== 'original') {
        const scaleMap: Record<string, string> = {
          '1080p': 'scale=1920:1080',
          '720p': 'scale=1280:720',
          '480p': 'scale=854:480',
        };
        if (scaleMap[resolution]) vfFilters.push(scaleMap[resolution]);
      } else if (needsVideoReencode && outputFormat !== 'gif' && outputFormat !== 'mp3') {
        // Fix for "width/height not divisible by 2" libx264 crash on original resolution
        vfFilters.push('scale=trunc(iw/2)*2:trunc(ih/2)*2');
      }

      if (framerate !== 'original' && outputFormat !== 'mp3') {
        args.push('-r', framerate);
      }

      if (outputFormat === 'gif') {
        vfFilters.push('fps=10', 'scale=320:-1:flags=lanczos');
      }

      if (vfFilters.length > 0 && outputFormat !== 'mp3') {
        args.push('-vf', vfFilters.join(','));
      } else if (!needsVideoReencode && outputFormat !== 'mp3') {
        args.push('-c:v', 'copy');
      }

      if (afFilters.length === 0 && !needsAudioReencode && !muteAudio && outputFormat !== 'gif' && outputFormat !== 'mp3') {
        args.push('-c:a', 'copy');
      }

      args.push(outputName);

      let exitCode = await ffmpeg.exec(args);
      
      // If it failed and we used audio filters (like areverse), it might be because the video has no audio track.
      // Let's try falling back without the audio filters.
      if (exitCode !== 0 && afFilters.length > 0) {
        console.warn("FFmpeg failed with audio filters. Trying again without audio filters...");
        const fallbackArgs = args.filter((a, i, arr) => {
          if (a === '-filter:a' || arr[i - 1] === '-filter:a') return false;
          return true;
        });
        exitCode = await ffmpeg.exec(fallbackArgs);
      }

      if (exitCode !== 0) {
        throw new Error(`Conversion failed. The operation may have run out of memory or encountered an unsupported format.`);
      }

      const fileData = await ffmpeg.readFile(outputName);
      const data = new Uint8Array(fileData as ArrayBuffer);
      
      const type = outputFormat === 'gif' ? 'image/gif' : outputFormat === 'mp3' ? 'audio/mpeg' : `video/${outputFormat}`;
      const url = URL.createObjectURL(new Blob([data.buffer], { type }));
      
      setOutputUrl(url);
      notify('Conversion completed!', 'success');
    } catch (error) {
      console.error(error);
      notify('Conversion failed', 'error');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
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
                  setVideoFile(e.target.files[0]);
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
                <video 
                  src={URL.createObjectURL(videoFile)}
                  controls 
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-200">{videoFile.name}</p>
                    <p className="text-xs text-slate-500">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button onClick={() => { setVideoFile(null); setOutputUrl(null); }} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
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
                  ) : (
                    <video 
                      src={outputUrl} 
                      controls 
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button variant="primary" className="w-full sm:w-auto" onClick={() => {
                    const a = document.createElement('a');
                    a.href = outputUrl;
                    a.download = `converted.${outputFormat}`;
                    a.click();
                  }}>
                    <Download className="w-4 h-4 mr-2" />
                    Download File
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
