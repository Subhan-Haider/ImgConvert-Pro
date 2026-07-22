import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { DesktopLayout } from './layouts/DesktopLayout';
import ScrollToTop from './components/ScrollToTop';
import Titlebar from './components/Titlebar';

// Lazy loaded pages
const Home = lazy(() => import('./pages/Home'));
const Converter = lazy(() => import('./pages/Converter'));
const Features = lazy(() => import('./pages/Features'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const PdfTools = lazy(() => import('./pages/PdfTools'));
const VideoTools = lazy(() => import('./pages/VideoTools'));
const AudioTools = lazy(() => import('./pages/AudioTools'));
const Downloader = lazy(() => import('./pages/Downloader'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Blog = lazy(() => import('./pages/Blog'));
const Settings = lazy(() => import('./pages/Settings'));

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
  </div>
);

function App() {
  const isElectron = window.windowControls !== undefined;

  return (
    <div className={`flex flex-col h-screen ${isElectron ? 'pt-8 overflow-hidden' : 'min-h-screen'}`}>
      <Titlebar />
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        {isElectron ? (
          <Routes>
            <Route path="/*" element={<DesktopLayout />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="converter" element={<Converter />} />
              <Route path="pdf-tools" element={<PdfTools />} />
              <Route path="video-tools" element={<VideoTools />} />
              <Route path="audio-tools" element={<AudioTools />} />
              <Route path="downloader" element={<Downloader />} />
              <Route path="features" element={<Features />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="blog" element={<Blog />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        )}
      </Suspense>
    </div>
  );
}

export default App;
