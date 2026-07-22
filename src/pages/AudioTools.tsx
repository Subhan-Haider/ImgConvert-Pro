import { useState, useRef, useEffect } from 'react';
import {
  Mic, Upload, Download, Trash2, Play, Pause, RefreshCw,
  Wand2, Volume2, VolumeX, Music, ChevronDown, ChevronUp,
  Waves, Zap,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import { Toggle } from '../components/Toggle';
import { useRecentActivity } from '../hooks/useRecentActivity';

// ─── Types ────────────────────────────────────────────────────────────────────
type NoiseProfile = 'voice' | 'music' | 'custom';
type ProcessingState = 'idle' | 'loading-ffmpeg' | 'processing' | 'done' | 'error';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(s: number) {
  if (!isFinite(s) || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}
function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

// ─── Waveform Visualizer ──────────────────────────────────────────────────────
function WaveformVisualizer({
  analyser,
  isPlaying,
  color = '#6366f1',
}: {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  color?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const drawIdle = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = color + '40';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      // Draw a gentle wavy idle line
      for (let x = 0; x <= canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.05) * 3;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    if (!analyser || !isPlaying) {
      cancelAnimationFrame(rafRef.current);
      drawIdle();
      return;
    }

    const bufLen = analyser.frequencyBinCount;
    const data = new Uint8Array(bufLen);

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(data);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
      ctx.beginPath();

      const sliceWidth = canvas.width / bufLen;
      let x = 0;
      for (let i = 0; i < bufLen; i++) {
        const v = data[i] / 128.0;
        const y = (v * canvas.height) / 2;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [analyser, isPlaying, color]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={80}
      className="w-full h-full"
    />
  );
}

// ─── Audio Player Card ─────────────────────────────────────────────────────────
function AudioPlayer({
  label,
  labelColor,
  dotColor,
  waveColor,
  analyser,
  isPlaying,
  currentTime,
  duration,
  onTogglePlay,
  onSeek,
  badge,
  extra,
}: {
  label: string;
  labelColor: string;
  dotColor: string;
  waveColor: string;
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onSeek: (t: number) => void;
  badge?: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${dotColor}`} />
        <span className={`text-xs font-bold uppercase tracking-widest ${labelColor}`}>{label}</span>
        {badge && <span className="ml-auto">{badge}</span>}
      </div>

      {/* Waveform */}
      <div className="h-16 bg-slate-200/70 dark:bg-slate-800/50 rounded-xl overflow-hidden shadow-inner dark:shadow-none">
        <WaveformVisualizer analyser={analyser} isPlaying={isPlaying} color={waveColor} />
      </div>

      {/* Seek bar + controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={onTogglePlay}
          className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-full shadow-lg transition-all active:scale-95
            ${waveColor === '#60a5fa'
              ? 'bg-blue-500 hover:bg-blue-400 shadow-blue-500/30'
              : 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/30'
            }`}
        >
          {isPlaying
            ? <Pause className="w-4 h-4 text-white" />
            : <Play className="w-4 h-4 text-white ml-0.5" />
          }
        </button>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.01}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="flex-1 h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer"
          style={{ accentColor: waveColor }}
        />
        <span className="text-xs text-slate-400 min-w-[65px] text-right tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {extra}

    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AudioTools() {
  const { toasts, addToast, removeToast } = useToast();
  const notify = (msg: string, type?: 'success' | 'error' | 'info') => addToast(msg, type);
  const { addActivity } = useRecentActivity();

  // File / output state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [inputUrl, setInputUrl] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<'mp3' | 'wav' | 'ogg' | 'flac'>('mp3');
  const [procState, setProcState] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [outputPath, setOutputPath] = useState<string | null>(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  // Playback state
  const [isPlayingInput, setIsPlayingInput] = useState(false);
  const [isPlayingOutput, setIsPlayingOutput] = useState(false);
  const [inputTime, setInputTime] = useState(0);
  const [inputDur, setInputDur] = useState(0);
  const [outputTime, setOutputTime] = useState(0);
  const [outputDur, setOutputDur] = useState(0);

  // Audio element refs
  const inputAudioRef = useRef<HTMLAudioElement | null>(null);
  const outputAudioRef = useRef<HTMLAudioElement | null>(null);

  // Web Audio API — use STATE so waveform re-renders when analyser is set
  const [inputAnalyser, setInputAnalyser] = useState<AnalyserNode | null>(null);
  const [outputAnalyser, setOutputAnalyser] = useState<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const inputSrcRef = useRef<MediaElementAudioSourceNode | null>(null);
  const outputSrcRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Settings
  const [noiseProfile, setNoiseProfile] = useState<NoiseProfile>('voice');
  const [highpassFreq, setHighpassFreq] = useState(80);
  const [lowpassFreq, setLowpassFreq] = useState(8000);
  const [compressionEnabled, setCompressionEnabled] = useState(true);
  const [noiseGateThreshold, setNoiseGateThreshold] = useState(-40);
  const [outputGain, setOutputGain] = useState(0);

  // Apply preset when profile changes
  useEffect(() => {
    if (noiseProfile === 'voice') { setHighpassFreq(80); setLowpassFreq(8000); }
    else if (noiseProfile === 'music') { setHighpassFreq(30); setLowpassFreq(20000); }
  }, [noiseProfile]);

  // When inputUrl changes, set src on the audio element and read metadata
  useEffect(() => {
    const el = inputAudioRef.current;
    if (!el || !inputUrl) return;
    el.src = inputUrl;
    el.load();
    el.onloadedmetadata = () => setInputDur(el.duration);
    setInputTime(0);
  }, [inputUrl]);

  // When outputUrl changes, set src on the output audio element
  useEffect(() => {
    const el = outputAudioRef.current;
    if (!el || !outputUrl) return;
    el.src = outputUrl;
    el.load();
    el.onloadedmetadata = () => setOutputDur(el.duration);
    setOutputTime(0);
    setIsPlayingOutput(false);
  }, [outputUrl]);

  // ── Setup Web Audio API graph ─────────────────────────────────────────────
  const ensureAudioCtx = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const connectInput = () => {
    const el = inputAudioRef.current;
    if (!el || inputSrcRef.current) return; // already connected
    const ctx = ensureAudioCtx();
    const src = ctx.createMediaElementSource(el);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    src.connect(analyser);
    analyser.connect(ctx.destination);
    inputSrcRef.current = src;
    setInputAnalyser(analyser); // triggers waveform re-render
  };

  const connectOutput = () => {
    const el = outputAudioRef.current;
    if (!el || outputSrcRef.current) return; // already connected
    const ctx = ensureAudioCtx();
    const src = ctx.createMediaElementSource(el);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    src.connect(analyser);
    analyser.connect(ctx.destination);
    outputSrcRef.current = src;
    setOutputAnalyser(analyser); // triggers waveform re-render
  };

  // ── Handle file selection ─────────────────────────────────────────────────
  const handleFile = (file: File) => {
    if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|ogg|flac|aac|m4a|wma|opus)$/i)) {
      notify('Please select a valid audio file (MP3, WAV, OGG, FLAC, AAC…)', 'error');
      return;
    }
    // Stop and reset old audio
    inputAudioRef.current?.pause();
    outputAudioRef.current?.pause();
    inputSrcRef.current = null;
    outputSrcRef.current = null;
    setInputAnalyser(null);
    setOutputAnalyser(null);
    setIsPlayingInput(false);
    setIsPlayingOutput(false);
    setOutputUrl(null);
    setProcState('idle');
    setProgress(0);
    setInputTime(0);
    setInputDur(0);
    setOutputTime(0);
    setOutputDur(0);

    if (inputUrl) URL.revokeObjectURL(inputUrl);
    addActivity(file.name, 'Audio Tools', '/audio-tools', file);
    const url = URL.createObjectURL(file);
    setAudioFile(file);
    setInputUrl(url);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  // ── Playback controls ─────────────────────────────────────────────────────
  const toggleInputPlay = () => {
    const el = inputAudioRef.current;
    if (!el) return;
    connectInput();
    if (isPlayingInput) {
      el.pause();
      setIsPlayingInput(false);
    } else {
      el.play().then(() => setIsPlayingInput(true)).catch(console.error);
    }
  };

  const toggleOutputPlay = () => {
    const el = outputAudioRef.current;
    if (!el) return;
    connectOutput();
    if (isPlayingOutput) {
      el.pause();
      setIsPlayingOutput(false);
    } else {
      el.play().then(() => setIsPlayingOutput(true)).catch(console.error);
    }
  };

  useEffect(() => {
    if (window.windowControls?.onOpenConverterProgress) {
      const cleanup = window.windowControls.onOpenConverterProgress((data: string) => {
        const match = data.match(/time=(\d{2}:\d{2}:\d{2}\.\d{2})/);
        if (match) {
           setProgress(p => Math.min(p + 1, 99)); // Faux progress for now
        }
      });
      return cleanup;
    }
  }, []);

  // ── Build filter chain ────────────────────────────────────────────────────
  const buildFilterChain = () => {
    const filters: string[] = [];
    filters.push(`highpass=f=${highpassFreq}`);
    filters.push(`lowpass=f=${lowpassFreq}`);
    filters.push(`agate=threshold=${Math.pow(10, noiseGateThreshold / 20).toFixed(6)}:range=0.05:attack=10:release=200`);
    filters.push(`anlmdn=s=7:p=0.002:r=0.002:m=15`);
    if (compressionEnabled) {
      filters.push(`acompressor=threshold=-18dB:ratio=4:attack=5:release=50:makeup=2dB`);
    }
    if (outputGain !== 0) {
      filters.push(`volume=${outputGain}dB`);
    }
    filters.push(`loudnorm=I=-16:TP=-1.5:LRA=11`);
    return filters.join(',');
  };

  // ── Main processing ───────────────────────────────────────────────────────
  const handleProcess = async () => {
    if (!audioFile) return;
    
    if (!window.windowControls?.runOpenConverter) {
      notify('Native conversion tool is not available in this environment.', 'error');
      return;
    }

    setProcState('processing');
    setProgress(0);
    setOutputUrl(null);
    setOutputPath(null);
    setIsPlayingOutput(false);
    outputSrcRef.current = null;
    setOutputAnalyser(null);

    try {
      const inputPath = window.windowControls?.getPathForFile 
        ? window.windowControls.getPathForFile(audioFile)
        : (audioFile as any).path;

      if (!inputPath) {
        throw new Error("Could not determine file path. Please ensure you are running the desktop app.");
      }
      
      const filterChain = buildFilterChain();
      
      let rawArgs: string[] = [];

      // Time clipping
      if (startTime) rawArgs.push('-ss', startTime);
      if (endTime) rawArgs.push('-to', endTime);

      if (outputFormat === 'mp3') {
        rawArgs.push('-codec:a', 'libmp3lame', '-q:a', '2');
      } else if (outputFormat === 'ogg') {
        rawArgs.push('-codec:a', 'libvorbis', '-q:a', '6');
      } else if (outputFormat === 'flac') {
        rawArgs.push('-codec:a', 'flac', '-compression_level', '8');
      } else {
        rawArgs.push('-codec:a', 'pcm_s16le');
      }

      const options = {
        audioFilters: filterChain,
        rawArgs
      };
      
      const result = await window.windowControls.runFfmpeg([inputPath, outputFormat, options] as any);
      
      if (result.success && result.outputPath) {
        setProgress(100);
        setOutputPath(result.outputPath);

        // Read the output file as base64 and create a Blob URL — avoids all
        // Electron custom-protocol / CORS / Windows path-encoding issues.
        try {
          const fileResult = await window.windowControls.readFileBase64(result.outputPath);
          if (fileResult.success && fileResult.data) {
            const byteChars = atob(fileResult.data);
            const byteNums = new Array(byteChars.length);
            for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
            const byteArray = new Uint8Array(byteNums);
            const blob = new Blob([byteArray], { type: fileResult.mimeType || 'audio/mpeg' });
            const blobUrl = URL.createObjectURL(blob);
            setOutputUrl(blobUrl);
          } else {
            throw new Error(fileResult.error || 'Could not read output file');
          }
        } catch (readErr: any) {
          throw new Error('File read failed: ' + readErr.message);
        }
        
        // Add to recent activity if possible
        try {
          addActivity(
            `denoised_audio.${outputFormat}`,
            'Audio Tools',
            '/audio-tools',
            audioFile,
            result.outputPath
          );
        } catch (e) {
          console.error(e);
        }
        
        setProcState('done');
        notify('Noise removal complete! 🎙️', 'success');
      } else {
        throw new Error(result.error || 'Native conversion failed');
      }
    } catch (err: any) {
      console.error(err);
      setProcState('error');
      notify(`Processing failed: ${err.message}`, 'error');
    }
  };

  const handleReset = () => {
    inputAudioRef.current?.pause();
    outputAudioRef.current?.pause();
    inputSrcRef.current = null;
    outputSrcRef.current = null;
    setInputAnalyser(null);
    setOutputAnalyser(null);
    setAudioFile(null);
    if (inputUrl) URL.revokeObjectURL(inputUrl);
    setInputUrl(null);
    setOutputUrl(null);
    setProcState('idle');
    setProgress(0);
    setIsPlayingInput(false);
    setIsPlayingOutput(false);
    setInputTime(0);
    setInputDur(0);
    setOutputTime(0);
    setOutputDur(0);
  };

  const isProcessing = procState === 'processing';

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 text-slate-900 dark:text-slate-100">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
      </div>
      {/* Always-mounted hidden audio elements — refs must be available before outputUrl renders the player */}
      <audio
        ref={inputAudioRef as React.RefObject<HTMLAudioElement>}
        crossOrigin="anonymous"
        preload="metadata"
        style={{ display: 'none' }}
        onTimeUpdate={() => { if (inputAudioRef.current) setInputTime(inputAudioRef.current.currentTime); }}
        onEnded={() => setIsPlayingInput(false)}
        onLoadedMetadata={() => { if (inputAudioRef.current) setInputDur(inputAudioRef.current.duration); }}
      />
      <audio
        ref={outputAudioRef as React.RefObject<HTMLAudioElement>}
        crossOrigin="anonymous"
        preload="metadata"
        style={{ display: 'none' }}
        onTimeUpdate={() => { if (outputAudioRef.current) setOutputTime(outputAudioRef.current.currentTime); }}
        onEnded={() => setIsPlayingOutput(false)}
        onLoadedMetadata={() => { if (outputAudioRef.current) setOutputDur(outputAudioRef.current.duration); }}
      />

      <div className="relative container mx-auto px-4 py-10 max-w-4xl">

        {/* Header */}
        <div className="flex items-start gap-4 mb-8">
          <div className="p-3 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl shadow-xl shadow-violet-500/30 shrink-0">
            <Wand2 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white leading-tight">Audio Noise Removal</h1>
            <p className="text-slate-400 mt-1 text-sm">
              Remove background noise, hiss &amp; hum from any audio — 100% in-browser, private.
            </p>
          </div>
        </div>

        {/* Step pills */}
        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { icon: <Upload className="w-3.5 h-3.5" />, label: '1. Upload Audio' },
            { icon: <Waves className="w-3.5 h-3.5" />, label: '2. Set Noise Profile' },
            { icon: <Zap className="w-3.5 h-3.5" />, label: '3. Process & Denoise' },
            { icon: <Download className="w-3.5 h-3.5" />, label: '4. Download Clean Audio' },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-slate-200/60 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-full text-xs text-slate-700 dark:text-slate-300 font-medium shadow-sm dark:shadow-none">
              <span className="text-violet-600 dark:text-violet-400">{s.icon}</span>{s.label}
            </div>
          ))}
        </div>

        {/* ── Upload Zone ── */}
        {!audioFile ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`relative border-2 border-dashed rounded-3xl p-16 text-center transition-all duration-300 cursor-pointer group
              ${isDragging
                ? 'border-violet-400 bg-violet-500/10 scale-[1.01]'
                : 'border-slate-300 dark:border-slate-700 hover:border-violet-500/60 hover:bg-violet-500/5 bg-white dark:bg-slate-900/40'}`}
          >
            <input id="audio-upload" type="file" accept="audio/*" className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <label htmlFor="audio-upload" className="cursor-pointer flex flex-col items-center">
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300 shadow-lg
                ${isDragging
                  ? 'bg-violet-500 shadow-violet-500/40 scale-110'
                  : 'bg-gradient-to-br from-violet-600/30 to-indigo-600/30 border border-violet-500/20 group-hover:scale-110'}`}
              >
                <Music className="w-10 h-10 text-violet-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                {isDragging ? 'Drop it here!' : 'Drop audio here or click to upload'}
              </h3>
              <p className="text-slate-500 text-sm">Supports MP3, WAV, OGG, FLAC, AAC, M4A and more</p>
            </label>
          </div>
        ) : (
          <div className="space-y-5">

            {/* ── Input Audio Player ── */}
            <Card className="p-5 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 backdrop-blur-sm rounded-2xl">
              <AudioPlayer
                label="Original Audio"
                labelColor="text-blue-400"
                dotColor="bg-blue-400 animate-pulse"
                waveColor="#60a5fa"
                analyser={inputAnalyser}
                isPlaying={isPlayingInput}
                currentTime={inputTime}
                duration={inputDur}
                onTogglePlay={toggleInputPlay}
                onSeek={(t) => { if (inputAudioRef.current) { inputAudioRef.current.currentTime = t; setInputTime(t); } }}
                extra={
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-slate-400 truncate font-medium max-w-[75%]">{audioFile.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600">{formatBytes(audioFile.size)}</span>
                      <button onClick={handleReset} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Remove file">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                }
              />
            </Card>

            {/* ── Noise Settings ── */}
            <Card className="p-5 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 backdrop-blur-sm rounded-2xl">
              <div className="flex items-center gap-2 mb-5">
                <Waves className="w-4 h-4 text-violet-400" />
                <h2 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider">Noise Profile</h2>
              </div>

              {/* Profile selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                {([
                  { id: 'voice', label: 'Voice / Podcast', icon: <Mic className="w-4 h-4" />, desc: 'Optimized for speech clarity' },
                  { id: 'music', label: 'Music', icon: <Music className="w-4 h-4" />, desc: 'Preserves full frequency range' },
                  { id: 'custom', label: 'Custom', icon: <Wand2 className="w-4 h-4" />, desc: 'Fine-tune manually below' },
                ] as { id: NoiseProfile; label: string; icon: React.ReactNode; desc: string }[]).map((p) => (
                  <button key={p.id} id={`profile-${p.id}`} onClick={() => setNoiseProfile(p.id)}
                    className={`p-3 rounded-xl border text-left transition-all duration-200 group
                      ${noiseProfile === p.id
                        ? 'border-violet-500/60 bg-violet-500/10 shadow-lg shadow-violet-500/10'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/30 hover:border-slate-400 dark:hover:border-slate-600'}`}
                  >
                    <div className={`mb-2 ${noiseProfile === p.id ? 'text-violet-400' : 'text-slate-500 group-hover:text-slate-400'}`}>{p.icon}</div>
                    <p className={`text-xs font-bold ${noiseProfile === p.id ? 'text-violet-300' : 'text-slate-400'}`}>{p.label}</p>
                    <p className="text-xs text-slate-600 mt-0.5 hidden sm:block">{p.desc}</p>
                  </button>
                ))}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-5">
                {['Background Hiss', 'Low-freq Rumble', 'Air Conditioning', 'Crowd Noise', 'Click & Pops', 'Electrical Hum', 'Wind Noise'].map(tag => (
                  <span key={tag} className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-full font-medium">✓ {tag}</span>
                ))}
              </div>

              {/* Advanced toggle */}
              <button onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-violet-400 transition-colors"
              >
                {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showAdvanced ? 'Hide' : 'Show'} Advanced Filter Settings
              </button>

              {showAdvanced && (
                <div className="mt-5 space-y-5 pt-5 border-t border-white/5">
                  {/* High-pass */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-semibold text-slate-300">High-Pass Filter <span className="text-violet-400">{highpassFreq} Hz</span></label>
                      <span className="text-xs text-slate-600">Removes low rumble</span>
                    </div>
                    <input type="range" min="20" max="400" value={highpassFreq}
                      onChange={(e) => { setNoiseProfile('custom'); setHighpassFreq(Number(e.target.value)); }}
                      className="w-full h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer" style={{ accentColor: '#8b5cf6' }} />
                    <div className="flex justify-between text-xs text-slate-600 mt-1"><span>20 Hz</span><span>400 Hz</span></div>
                  </div>
                  {/* Low-pass */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-semibold text-slate-300">Low-Pass Filter <span className="text-violet-400">{lowpassFreq.toLocaleString()} Hz</span></label>
                      <span className="text-xs text-slate-600">Removes high hiss</span>
                    </div>
                    <input type="range" min="2000" max="20000" step="500" value={lowpassFreq}
                      onChange={(e) => { setNoiseProfile('custom'); setLowpassFreq(Number(e.target.value)); }}
                      className="w-full h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer" style={{ accentColor: '#8b5cf6' }} />
                    <div className="flex justify-between text-xs text-slate-600 mt-1"><span>2 kHz</span><span>20 kHz</span></div>
                  </div>
                  {/* Noise gate */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-semibold text-slate-300">Noise Gate Threshold <span className="text-violet-400">{noiseGateThreshold} dB</span></label>
                      <span className="text-xs text-slate-600">Silences quiet sections</span>
                    </div>
                    <input type="range" min="-70" max="-10" value={noiseGateThreshold}
                      onChange={(e) => setNoiseGateThreshold(Number(e.target.value))}
                      className="w-full h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer" style={{ accentColor: '#8b5cf6' }} />
                    <div className="flex justify-between text-xs text-slate-600 mt-1"><span>-70 dB (gentle)</span><span>-10 dB (aggressive)</span></div>
                  </div>
                  {/* Output gain */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-semibold text-slate-300">Output Gain <span className="text-violet-400">{outputGain > 0 ? '+' : ''}{outputGain} dB</span></label>
                      <span className="text-xs text-slate-600">Boost or reduce volume</span>
                    </div>
                    <input type="range" min="-12" max="12" value={outputGain}
                      onChange={(e) => setOutputGain(Number(e.target.value))}
                      className="w-full h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer" style={{ accentColor: '#8b5cf6' }} />
                    <div className="flex justify-between text-xs text-slate-600 mt-1"><span>-12 dB</span><span>+12 dB</span></div>
                  </div>
                  {/* Compression */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-300">Dynamic Compression</h4>
                      <p className="text-xs text-slate-600">Even out loud and quiet parts</p>
                    </div>
                    <Toggle id="compression" checked={compressionEnabled} onChange={setCompressionEnabled} />
                  </div>

                {/* Time Clipping */}
                <div className="pt-4 border-t border-slate-200 dark:border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Start Time (sec or HH:MM:SS)</label>
                    <input
                      type="text"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      placeholder="e.g. 00:00:10"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-violet-500 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">End Time (sec or HH:MM:SS)</label>
                    <input
                      type="text"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      placeholder="e.g. 00:01:30"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-violet-500 mt-1"
                    />
                  </div>
                </div>
              </div>
            )}
            </Card>

            {/* ── Format & Process ── */}
            <Card className="p-5 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 backdrop-blur-sm rounded-2xl">
              <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 space-y-2">
                  <label className="text-sm font-semibold text-slate-300">Output Format</label>
                  <select id="output-format" value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value as typeof outputFormat)}
                    className="w-full h-12 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 text-slate-700 dark:text-slate-300 outline-none focus:border-violet-500 transition-colors"
                  >
                    <option value="mp3">MP3 — Compressed (most compatible)</option>
                    <option value="wav">WAV — Lossless (studio quality)</option>
                    <option value="ogg">OGG Vorbis — Open source compressed</option>
                    <option value="flac">FLAC — Lossless compressed</option>
                  </select>
                </div>
                <button id="btn-process" onClick={handleProcess} disabled={isProcessing}
                  className={`h-12 px-8 rounded-xl font-bold text-sm flex items-center gap-2.5 transition-all duration-200 shadow-lg shrink-0
                    ${isProcessing
                      ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 cursor-wait border border-violet-200 dark:border-violet-700/50'
                      : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98]'}`}
                >
                  {isProcessing ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Processing {progress}%</>
                  ) : (
                    <><Wand2 className="w-4 h-4" /> Remove Noise</>
                  )}
                </button>
              </div>

              {isProcessing && (
                <div className="mt-4">
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-violet-600 to-indigo-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(2, Math.min(100, progress))}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2 text-center">Applying noise filters via FFmpeg WebAssembly…</p>
                </div>
              )}
            </Card>

            {/* ── Output Audio Player ── */}
            {outputUrl && (
              <Card className="p-5 bg-white/80 dark:bg-slate-900/60 border border-emerald-500/20 backdrop-blur-sm rounded-2xl">
                <AudioPlayer
                  label="Cleaned Audio"
                  labelColor="text-emerald-400"
                  dotColor="bg-emerald-400"
                  waveColor="#34d399"
                  analyser={outputAnalyser}
                  isPlaying={isPlayingOutput}
                  currentTime={outputTime}
                  duration={outputDur}
                  onTogglePlay={toggleOutputPlay}
                  onSeek={(t) => { if (outputAudioRef.current) { outputAudioRef.current.currentTime = t; setOutputTime(t); } }}
                  badge={
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs text-emerald-400 font-bold">
                      ✓ Noise Removed
                    </span>
                  }
                  extra={
                    <div className="flex flex-col sm:flex-row gap-3 mt-4">
                      {window.windowControls ? (
                        <>
                          <button onClick={() => {
                            if (outputPath) window.windowControls.showItemInFolder(outputPath);
                          }}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm transition-all active:scale-[0.98]"
                          >
                            <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
                            Open Folder
                          </button>
                          <button onClick={async () => {
                            if (outputPath && window.windowControls && 'saveFile' in window.windowControls) {
                              const savedPath = await window.windowControls.saveFile(outputPath, `denoised_audio.${outputFormat}`);
                              if (savedPath) notify('File saved successfully!', 'success');
                            } else {
                              const a = document.createElement('a');
                              a.href = outputUrl;
                              a.download = `denoised_audio.${outputFormat}`;
                              a.click();
                            }
                          }}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98]"
                          >
                            <Download className="w-4 h-4" />
                            Save As...
                          </button>
                        </>
                      ) : (
                        <button onClick={() => {
                          const a = document.createElement('a');
                          a.href = outputUrl;
                          a.download = `denoised_audio.${outputFormat}`;
                          a.click();
                        }}
                          className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98]"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      )}
                      
                      <button onClick={handleProcess}
                        className="flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-sm transition-all"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Re-process
                      </button>
                    </div>
                  }
                />
              </Card>
            )}

          </div>
        )}

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10">
          {[
            { icon: <Waves className="w-5 h-5 text-violet-400" />, title: 'FFT Spectral Denoising', desc: 'Non-local means algorithm (anlmdn) analyzes frequency content frame-by-frame to intelligently separate noise from signal.' },
            { icon: <Volume2 className="w-5 h-5 text-blue-400" />, title: 'Multi-Stage Filter Chain', desc: 'High-pass + Low-pass + Noise Gate + Compressor + Loudness normalization applied in sequence for maximum clarity.' },
            { icon: <VolumeX className="w-5 h-5 text-emerald-400" />, title: '100% Private & Local', desc: 'All processing happens in your browser via WebAssembly. Your audio never leaves your device.' },
          ].map((item, i) => (
            <div key={i} className="p-4 bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl">
              <div className="mb-3">{item.icon}</div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{item.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
