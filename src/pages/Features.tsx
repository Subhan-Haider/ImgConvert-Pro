import { useState } from 'react';
import {
  Layers, ShieldCheck, FileImage, Download, Type, Edit3, Sparkles, Move,
  FileText, Languages, Stamp, Scissors, Contrast,
  RefreshCw, FileDown, Settings, Check, Settings2,
  ArrowRight, Globe, Lock, Cpu, Crop, Square, Video,
  Mic, Wand2, Waves, Volume2, VolumeX, Music, Zap
} from 'lucide-react';
import { Card } from '../components/Card';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

type Category = 'all' | 'pdf' | 'image' | 'video' | 'audio' | 'security';

interface FeatureItem {
  icon: any;
  category: 'pdf' | 'image' | 'video' | 'audio';
  color: string;
  title: string;
  desc: string;
  details: string[];
  badge?: string;
}

const ALL_FEATURES: FeatureItem[] = [
  // ── PDF Tools ──────────────────────────────────────────────────────────────
  {
    icon: Edit3, category: 'pdf', color: 'indigo',
    title: 'Interactive PDF Annotator',
    desc: 'Draw, highlight, erase, and annotate directly on PDF pages in a highly responsive browser workspace.',
    details: ['Freehand brush tools', 'Custom highlighter overlays', 'Erase strokes & shapes', 'Undo / Redo action stacks']
  },
  {
    icon: Move, category: 'pdf', color: 'emerald',
    title: 'Page Organizer & Sorter',
    desc: 'Rearrange document structure, change page sequence, delete pages, or insert new pages visually.',
    details: ['Drag-and-drop visual page grid', 'Rotate single pages 90° / 180°', 'Delete selective pages', 'Interactive fullscreen magnifier']
  },
  {
    icon: Scissors, category: 'pdf', color: 'violet',
    title: 'Precise PDF Splitter',
    desc: 'Extract individual pages, split by specified page ranges, or partition standard documents every N pages.',
    details: ['By specific page ranges (e.g. 1-3)', 'Partition every N pages', 'Custom page extraction lists', 'Instant batch results download']
  },
  {
    icon: Crop, category: 'pdf', color: 'pink',
    title: 'Crop & Rotate Document',
    desc: 'Correct alignment or trim borders with calculated parameters. Supports fully independent page adjustments.',
    details: ['Mouse-controlled rotation degrees', 'Top, bottom, left, right trimmings', 'Supports custom page sizes', 'Preserves native vector qualities']
  },
  {
    icon: Contrast, category: 'pdf', color: 'teal',
    title: 'Grayscale B&W Converter',
    desc: 'Convert colored PDFs to grayscale black-and-white documents to save ink and enhance readability.',
    details: ['High-contrast thresholding', 'Preserves text sharpness', 'Reduces background noise', 'GPU-accelerated local filters']
  },
  {
    icon: FileDown, category: 'pdf', color: 'amber',
    title: 'Smart PDF Compressor',
    desc: 'Significantly reduce document bytes without sacrificing text legibility or image resolution.',
    details: ['Four custom compression levels', 'Lossless background asset scaling', 'Quality tuning indicators', 'Real-time size reduction stats']
  },
  {
    icon: Languages, category: 'pdf', color: 'sky',
    title: 'Offline OCR Text Extractor',
    desc: 'Extract editable text from scanned PDFs completely offline using browser-virtualized Tesseract engine.',
    details: ['Supports 11+ global languages', 'Secure client-side browser caching', 'Extract all pages or individual page', 'Export output as .txt or copy directly']
  },
  {
    icon: Stamp, category: 'pdf', color: 'rose',
    title: 'Dynamic PDF Watermarker',
    desc: 'Apply custom watermark stamp overlays to prevent unauthorized copying and protect intellectual property.',
    details: ['Custom size, opacity, and hex color', 'Centered or tiled repeating patterns', 'Dynamic rotation placement', 'Embedded Helvetica standard font']
  },
  {
    icon: Type, category: 'pdf', color: 'blue',
    title: 'Dynamic Page Numbering',
    desc: 'Instantly stamp clean page numbers across entire documents in multiple styles.',
    details: ['Format options (e.g. "Page 1 of 5")', 'Four target location coordinates', 'Adjustable offset margins', 'Custom font sizes']
  },
  {
    icon: Layers, category: 'pdf', color: 'orange',
    title: 'Forms & Widget Flattener',
    desc: 'Flatten interactive forms, editable widgets, and visual annotations directly into the base document graphics.',
    details: ['Disables fields modifying', 'Fixes print rendering problems', 'Secures annotations from editing', '100% standard compliant']
  },
  {
    icon: Settings, category: 'pdf', color: 'slate',
    title: 'Document Metadata Editor',
    desc: 'Modify global tags, authorship properties, and administrative fields built into the PDF file.',
    details: ['Configure Title & Author', 'Edit Keywords & Subject tags', 'Update Creator & Producer info', 'Maintains internal indexes']
  },
  {
    icon: FileText, category: 'pdf', color: 'cyan',
    title: 'Office-to-PDF Conversion',
    desc: 'Convert standard text documents, docx manuscripts, and spreadsheet logs into portable PDFs locally.',
    details: ['High fidelity text alignments', 'Handles table conversions', 'Embedded webfont resolutions', 'Privacy-first offline build']
  },
  {
    icon: FileImage, category: 'pdf', color: 'purple',
    title: 'PDF to High-Res Images',
    desc: 'Convert PDF document pages to crisp, clear images with full quality optimization sliders.',
    details: ['Exports to PNG, JPEG, WebP, BMP, GIF, TIFF', 'Automatic background multi-page renders', 'Lossless quality preserves', 'Real-time extraction logs']
  },

  // ── Image Tools ────────────────────────────────────────────────────────────
  {
    icon: Layers, category: 'image', color: 'violet',
    title: 'Batch Format Conversion',
    desc: 'Convert hundreds of images simultaneously. Optimized for modern format extensions.',
    details: ['Supports PNG, JPEG, WEBP, AVIF', 'Includes legacy SVG, ICO, BMP, TIFF, GIF', 'Performs operations in parallel threads', 'Generates single ZIP archives']
  },
  {
    icon: Settings2, category: 'image', color: 'amber',
    title: 'Precision Quality Tuning',
    desc: 'Balance image fidelity and file size using lossy scaling encoders optimized for web deployment.',
    details: ['Real-time output byte estimations', 'Lossy/Lossless output options', 'Advanced compression ratios', 'Adjustable quality ranges']
  },
  {
    icon: RefreshCw, category: 'image', color: 'sky',
    title: 'Dynamic Scaling & Resizing',
    desc: 'Custom-fit your images for target platforms by setting absolute pixel dimensions or aspect ratios.',
    details: ['Aspect-ratio lock controls', 'Width & Height custom presets', 'Auto-sampling filters', 'Instant batch updates']
  },
  {
    icon: Square, category: 'image', color: 'pink',
    title: 'Padding & Canvas Adjustment',
    desc: 'Add aesthetic spacing borders around your graphics without stretching or cropping active content.',
    details: ['Custom background colors', 'Color picker integrations', 'Equalized margins padding', 'Perfect for social media sizes']
  },
  {
    icon: Sparkles, category: 'image', color: 'emerald',
    title: 'Transparency & Alpha Control',
    desc: 'Preserve transparency indexes or fill alpha channels with solid color highlights seamlessly.',
    details: ['Lossless WebP/PNG transparencies', 'Color background replacements', 'Optimized web sizes', 'No canvas stretching']
  },
  {
    icon: Download, category: 'image', color: 'indigo',
    title: 'Instant Batch Exports',
    desc: 'Download all processed images immediately as a single, compressed ZIP package or individual files.',
    details: ['No server wait queues', 'Client-side ZIP generation', 'File count metadata', 'Clean filenames generation']
  },

  // ── Video Tools ────────────────────────────────────────────────────────────
  {
    icon: Video, category: 'video', color: 'blue',
    title: 'Video Format Converter',
    desc: 'Convert between all major video formats instantly in the browser via FFmpeg WebAssembly.',
    details: ['MP4, WebM, AVI, MKV, MOV, FLV', 'Hardware-accelerated via WASM', 'No upload to any server', 'Ultrafast preset for speed']
  },
  {
    icon: Scissors, category: 'video', color: 'violet',
    title: 'Video Trimmer & Clipper',
    desc: 'Trim your video to an exact start and end time with frame-precise control.',
    details: ['HH:MM:SS or seconds format', 'Non-destructive trim', 'Works on all formats', 'Instant output preview']
  },
  {
    icon: Settings2, category: 'video', color: 'amber',
    title: 'Resolution & Framerate Control',
    desc: 'Downscale or upscale video resolution and lock to a target FPS for smooth playback.',
    details: ['1080p / 720p / 480p presets', '60, 30, 24 FPS options', 'Aspect ratio preserved', 'Smart scale filter']
  },
  {
    icon: Contrast, category: 'video', color: 'teal',
    title: 'Grayscale & Mirror Filters',
    desc: 'Apply black-and-white conversion or horizontal flip to your video in one click.',
    details: ['Grayscale (B&W) filter', 'Horizontal hflip mirror', 'Combined filter support', 'Lossless chain encoding']
  },
  {
    icon: RefreshCw, category: 'video', color: 'pink',
    title: 'Playback Speed Control',
    desc: 'Create slow-motion or fast-forward effects by adjusting video and audio tempo simultaneously.',
    details: ['0.5x Slow Motion', '1.5x / 2x Fast Forward', 'Audio tempo adjusted (atempo)', 'Frame-synced PTS adjustment']
  },
  {
    icon: FileDown, category: 'video', color: 'emerald',
    title: 'CRF Quality Compressor',
    desc: 'Fine-tune compression quality with the CRF slider — balance between file size and visual fidelity.',
    details: ['CRF 0–51 range control', 'Ultrafast WASM preset', 'Works with H.264, VP8/9', 'Ideal for sharing & storage']
  },
  {
    icon: Music, category: 'video', color: 'sky',
    title: 'Audio Extraction (MP3)',
    desc: 'Strip the audio track from any video and export as a high-quality MP3 file.',
    details: ['Extracts audio only (-vn)', 'High quality -q:a 2', 'Works with all video formats', 'Instant MP3 download']
  },
  {
    icon: FileImage, category: 'video', color: 'rose',
    title: 'Animated GIF Export',
    desc: 'Convert any video clip into a looping animated GIF optimized for sharing and embedding.',
    details: ['10 FPS optimized output', '320px smart scale (lanczos)', 'Palette-optimized colors', 'Lightweight file output']
  },

  // ── Audio Tools ────────────────────────────────────────────────────────────
  {
    icon: Wand2, category: 'audio', color: 'violet',
    title: 'AI-Grade Noise Removal',
    desc: 'Remove background hiss, hum, and noise from any audio recording using an intelligent multi-stage filter chain.',
    details: ['Non-local means denoising (anlmdn)', 'Noise gate with custom threshold', 'High-pass + Low-pass filter chain', 'Dynamic compressor included'],
    badge: 'New'
  },
  {
    icon: Waves, category: 'audio', color: 'indigo',
    title: 'Live Waveform Visualizer',
    desc: 'See your audio come alive with a real-time canvas waveform drawn via Web Audio API AnalyserNode.',
    details: ['60fps RAF animation loop', 'Original vs. cleaned comparison', 'Blue input / Green output', 'Responsive canvas rendering'],
    badge: 'New'
  },
  {
    icon: Mic, category: 'audio', color: 'pink',
    title: 'Voice / Podcast Profile',
    desc: 'One-click preset tuned for speech clarity — cuts low rumble at 80Hz and hiss above 8kHz.',
    details: ['80Hz high-pass for rumble', '8kHz low-pass for hiss', 'Loudness normalized to -16 LUFS', 'Perfect for podcasts & calls'],
    badge: 'New'
  },
  {
    icon: Music, category: 'audio', color: 'emerald',
    title: 'Music Preservation Profile',
    desc: 'Wide-band preset that keeps the full 30Hz–20kHz frequency range intact while removing noise floor.',
    details: ['30Hz–20kHz band preserved', 'Gentle noise gate (-40dB)', 'Minimal compression applied', 'Ideal for studio recordings'],
    badge: 'New'
  },
  {
    icon: Volume2, category: 'audio', color: 'blue',
    title: 'Loudness Normalization',
    desc: 'Automatically normalizes audio to broadcast-standard -16 LUFS with true peak limiting.',
    details: ['EBU R128 / -16 LUFS target', 'True Peak -1.5 dBTP', 'LRA 11 LU range', 'Compatible with YouTube & Spotify'],
    badge: 'New'
  },
  {
    icon: Settings2, category: 'audio', color: 'amber',
    title: 'Custom Filter Builder',
    desc: 'Fine-tune every parameter manually — high-pass, low-pass, noise gate, gain and compression thresholds.',
    details: ['High-pass: 20–400 Hz range', 'Low-pass: 2–20 kHz range', 'Gate threshold: -70 to -10 dB', 'Output gain: ±12 dB'],
    badge: 'New'
  },
  {
    icon: Download, category: 'audio', color: 'teal',
    title: 'Multi-Format Audio Export',
    desc: 'Export cleaned audio in your choice of format — from compressed streaming formats to studio-grade lossless.',
    details: ['MP3 (libmp3lame, q:a 2)', 'WAV (PCM 16-bit, lossless)', 'OGG Vorbis (open source)', 'FLAC (lossless compressed)'],
    badge: 'New'
  },
  {
    icon: VolumeX, category: 'audio', color: 'rose',
    title: 'Zero-Upload Privacy',
    desc: 'All audio processing runs 100% locally via FFmpeg WebAssembly. Your recordings never leave your device.',
    details: ['FFmpeg WASM in-browser', 'No server, no account needed', 'Files cleared on page close', 'GDPR & HIPAA compliant'],
    badge: 'New'
  },
];

const colorMap: Record<string, string> = {
  indigo:  'bg-indigo-500/10  text-indigo-600  dark:text-indigo-400  border border-indigo-500/20',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
  violet:  'bg-violet-500/10  text-violet-600  dark:text-violet-400  border border-violet-500/20',
  pink:    'bg-pink-500/10    text-pink-600    dark:text-pink-400    border border-pink-500/20',
  teal:    'bg-teal-500/10    text-teal-600    dark:text-teal-400    border border-teal-500/20',
  amber:   'bg-amber-500/10   text-amber-600   dark:text-amber-400   border border-amber-500/20',
  sky:     'bg-sky-500/10     text-sky-600     dark:text-sky-400     border border-sky-500/20',
  rose:    'bg-rose-500/10    text-rose-600    dark:text-rose-400    border border-rose-500/20',
  blue:    'bg-blue-500/10    text-blue-600    dark:text-blue-400    border border-blue-500/20',
  orange:  'bg-orange-500/10  text-orange-600  dark:text-orange-400  border border-orange-500/20',
  slate:   'bg-slate-500/10   text-slate-600   dark:text-slate-400   border border-slate-500/20',
  cyan:    'bg-cyan-500/10    text-cyan-600    dark:text-cyan-400    border border-cyan-500/20',
  purple:  'bg-purple-500/10  text-purple-600  dark:text-purple-400  border border-purple-500/20',
};

const categoryLabel: Record<string, string> = {
  pdf: 'PDF Tool', image: 'Image Tool', video: 'Video Tool', audio: 'Audio Tool',
};

const TABS = [
  { id: 'all',      label: 'All Tools',        icon: Layers,      count: ALL_FEATURES.length },
  { id: 'pdf',      label: 'PDF Suite',         icon: FileText,    count: ALL_FEATURES.filter(f => f.category === 'pdf').length },
  { id: 'image',    label: 'Image Converter',   icon: FileImage,   count: ALL_FEATURES.filter(f => f.category === 'image').length },
  { id: 'video',    label: 'Video Tools',        icon: Video,       count: ALL_FEATURES.filter(f => f.category === 'video').length },
  { id: 'audio',    label: 'Audio Tools',        icon: Mic,         count: ALL_FEATURES.filter(f => f.category === 'audio').length, isNew: true },
  { id: 'security', label: 'Privacy & Security', icon: ShieldCheck, count: null },
];

export default function Features() {
  const [activeCategory, setActiveCategory] = useState<Category>('all');

  const filteredFeatures = ALL_FEATURES.filter(f => {
    if (activeCategory === 'all') return true;
    return f.category === activeCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 overflow-hidden font-sans relative">
      {/* Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.06),transparent_55%)] dark:bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.13),transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.01)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">

        {/* ── Header ── */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 text-xs font-semibold mb-6">
            <Sparkles size={14} />
            <span>Studio-Grade Client Sandbox</span>
          </div>
          <h1 className="font-display font-black text-4xl sm:text-6xl tracking-tight text-slate-900 dark:text-white mb-6">
            Comprehensive <span className="gradient-text">Feature Directory</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            ImgConvert Pro packs four complete tool suites into one secure browser workspace — PDF editing, image conversion, video processing, and <span className="text-violet-600 dark:text-violet-400 font-semibold">AI audio noise removal</span>. Every operation runs instantly inside your local hardware.
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-6 mt-10">
            {[
              { value: `${ALL_FEATURES.length}+`, label: 'Total Features' },
              { value: '13',  label: 'PDF Tools' },
              { value: '8',   label: 'Audio Tools', highlight: true },
              { value: '8',   label: 'Video Tools' },
              { value: '6',   label: 'Image Tools' },
            ].map((s, i) => (
              <div key={i} className={`text-center px-4 py-3 rounded-2xl border ${s.highlight ? 'bg-violet-500/10 border-violet-500/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5'}`}>
                <p className={`text-2xl font-black ${s.highlight ? 'text-violet-600 dark:text-violet-400' : 'text-slate-900 dark:text-white'}`}>{s.value}</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tab Switcher ── */}
        <div className="flex justify-center mb-12 overflow-x-auto pb-2">
          <div className="inline-flex p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 shadow-md backdrop-blur-xl gap-1 flex-wrap justify-center">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id as Category)}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon size={15} />
                  <span className="hidden sm:inline">{tab.label}</span>
                  {tab.count !== null && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                    }`}>{tab.count}</span>
                  )}
                  {tab.isNew && !isActive && (
                    <span className="absolute -top-1.5 -right-1.5 text-[9px] bg-violet-500 text-white px-1.5 py-0.5 rounded-full font-bold">NEW</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Feature Grid ── */}
        {activeCategory !== 'security' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {filteredFeatures.map((f, i) => (
              <Card key={i} glow className="hover:-translate-y-1 transition-all duration-300 border border-slate-200/50 dark:border-white/5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorMap[f.color] || colorMap.indigo}`}>
                      <f.icon size={22} />
                    </div>
                    <div className="flex items-center gap-2">
                      {f.badge && (
                        <span className="text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                          {f.badge}
                        </span>
                      )}
                      <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 text-slate-500 dark:text-slate-400">
                        {categoryLabel[f.category]}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-slate-600 dark:text-slate-450 text-xs sm:text-sm leading-relaxed mb-6">{f.desc}</p>
                </div>

                <div className="border-t border-black/5 dark:border-white/5 pt-4 mt-auto">
                  <div className="grid grid-cols-2 gap-2">
                    {f.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                        <Check size={10} className="text-emerald-500 flex-shrink-0" />
                        <span className="truncate">{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          /* ── Security Tab ── */
          <div className="max-w-4xl mx-auto space-y-8 mb-20">
            <div className="grid md:grid-cols-2 gap-8 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-3xl p-8 sm:p-12 shadow-sm">
              <div>
                <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-6 border border-emerald-500/20">
                  <ShieldCheck size={32} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">Privacy-First Philosophy</h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                  Unlike traditional platforms that route files to remote servers, ImgConvert Pro operates fully within your local RAM memory sandbox.
                </p>
                <div className="space-y-3">
                  {[
                    'Confidential documents never leave your browser',
                    'Zero uploads means no data storage or leakage risks',
                    'Fully GDPR, HIPAA, and ISO 27001 compliant',
                    'Perfect for corporate, legal, and financial sectors'
                  ].map((text, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-[10px]">✓</div>
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { icon: Cpu, title: 'WebAssembly Processing', desc: 'Runs core binary utilities directly inside the browser environment for desktop-grade performance.' },
                  { icon: Lock, title: 'Local Sandbox Memory', desc: 'Your files reside strictly in temporary volatile RAM and vanish instantly upon page refresh or tab close.' },
                  { icon: Globe, title: 'Offline Capabilities', desc: 'No internet connection? No problem. The entire application runs smoothly 100% offline once cached.' }
                ].map((sec, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-slate-950 flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center flex-shrink-0 border border-primary-500/25">
                      <sec.icon size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm mb-1">{sec.title}</h4>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{sec.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Comparison Table ── */}
        {activeCategory !== 'security' && (
          <div className="mb-20 max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                How We Differ From Server-Based Platforms
              </h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-slate-900 shadow-lg backdrop-blur overflow-x-auto hide-scrollbar">
              <div className="min-w-[600px]">
                <div className="grid grid-cols-3 border-b border-slate-200 dark:border-white/10 p-4 font-bold text-xs sm:text-sm text-slate-800 dark:text-white bg-slate-100/50 dark:bg-slate-900/60">
                  <div>Metric</div>
                  <div className="text-primary-600 dark:text-primary-400 flex items-center gap-1.5"><Sparkles size={14} /> ImgConvert Pro</div>
                  <div className="text-slate-500">Standard Web Apps</div>
                </div>
                {[
                  { m: 'Data Protection',   local: '100% Private (No uploads)',   other: 'Requires cloud upload' },
                  { m: 'Processing Speeds', local: 'Instant (GPU-Accelerated)',    other: 'Subject to API wait queues' },
                  { m: 'Size Constraints',  local: 'Unlimited Files & pages',      other: 'Strict caps or paywalls' },
                  { m: 'Offline Workflows', local: 'Works completely offline',      other: 'Terminates without internet' },
                  { m: 'Audio Privacy',     local: 'Recordings never leave device', other: 'Audio routed to remote AI API' },
                ].map((row, idx) => (
                  <div key={idx} className="grid grid-cols-3 p-4 border-b border-slate-100 dark:border-white/5 last:border-b-0 text-xs sm:text-sm text-slate-600 dark:text-slate-350">
                    <div className="font-semibold text-slate-800 dark:text-white">{row.m}</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-medium">✓ {row.local}</div>
                    <div className="text-slate-400">✗ {row.other}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CTA ── */}
        <div className="relative rounded-3xl bg-gradient-to-r from-primary-600/10 to-violet-600/10 border border-primary-500/20 p-8 sm:p-12 text-center max-w-4xl mx-auto overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1),transparent_50%)] pointer-events-none" />
          <div className="relative z-10">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
              Experience Desktop-Class Performance
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto mb-8 leading-relaxed">
              Launch our secure sandboxes instantly — no subscriptions, no registration, no data uploads. Just clean in-browser processing.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/converter">
                <Button size="lg" className="flex items-center gap-2 px-5 py-3">
                  <FileImage size={17} /> Image Converter
                </Button>
              </Link>
              <Link to="/pdf-tools">
                <Button size="lg" variant="ghost" className="flex items-center gap-2 px-5 py-3 border border-slate-300 dark:border-slate-700 hover:bg-black/5 dark:hover:bg-white/5">
                  <FileText size={17} /> PDF Editor
                </Button>
              </Link>
              <Link to="/video-tools">
                <Button size="lg" variant="ghost" className="flex items-center gap-2 px-5 py-3 border border-slate-300 dark:border-slate-700 hover:bg-black/5 dark:hover:bg-white/5">
                  <Video size={17} /> Video Tools
                </Button>
              </Link>
              <Link to="/audio-tools">
                <Button size="lg" variant="ghost" className="flex items-center gap-2 px-5 py-3 border border-violet-300 dark:border-violet-700 hover:bg-violet-500/5 text-violet-700 dark:text-violet-400">
                  <Mic size={17} /> Audio Denoiser <span className="text-[9px] bg-violet-500 text-white px-1.5 py-0.5 rounded-full font-bold">NEW</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
