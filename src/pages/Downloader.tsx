import { Download } from 'lucide-react';
import { Card } from '../components/Card';

export default function Downloader() {
  return (
    <div className="container mx-auto px-4 py-8 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6 shrink-0">
        <div className="p-3 bg-blue-100 dark:bg-blue-500/20 rounded-xl text-blue-600 dark:text-blue-400">
          <Download className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Media Downloader</h1>
          <p className="text-slate-500 dark:text-slate-400">Download videos and audio from YouTube, TikTok, Instagram and more.</p>
        </div>
      </div>

      <Card className="flex-1 overflow-hidden border border-slate-200 dark:border-white/5 bg-white/70 dark:bg-slate-900/50 backdrop-blur rounded-2xl relative min-h-[500px]">
        <iframe 
          src="https://media.subhan.tech/" 
          className="w-full h-full border-0 absolute inset-0"
          title="Universal Media Downloader"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
        ></iframe>
      </Card>
    </div>
  );
}
