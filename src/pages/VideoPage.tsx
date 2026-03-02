import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, Play, Pause, RotateCcw, Download, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// Lazy-load the entire Remotion player wrapper to avoid bundling Remotion in the main chunk.
// Remotion + scenes are only downloaded when /video is accessed.
const LazyRemotionPlayerWrapper = lazy(() => import('../components/RemotionPlayerWrapper'));

function VideoLoader() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <Loader2 className="w-10 h-10 animate-spin text-accent" />
    </div>
  );
}

export function VideoPage() {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <div className="flex items-center justify-between p-6 border-b border-border-subtle">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <h1 className="text-xl font-semibold text-text-primary">RankPulse Explainer Video</h1>
        <div className="w-20" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
        <div className="w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-border-subtle">
          <Suspense fallback={<VideoLoader />}>
            <LazyRemotionPlayerWrapper
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              isRecording={isRecording}
              setIsRecording={setIsRecording}
              recordingProgress={recordingProgress}
              setRecordingProgress={setRecordingProgress}
            />
          </Suspense>
        </div>

        <div className="flex items-center gap-4">
          <button
            disabled={isRecording}
            onClick={() => setIsPlaying(false)}
            className="p-3 rounded-full bg-bg-secondary border border-border-subtle hover:border-accent/50 transition-colors disabled:opacity-50"
            title="Restart"
          >
            <RotateCcw className="w-5 h-5 text-text-secondary" />
          </button>
          <button
            disabled={isRecording}
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-4 rounded-full bg-accent hover:bg-accent-hover transition-colors shadow-accent-glow disabled:opacity-50"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 text-white" fill="white" />
            ) : (
              <Play className="w-6 h-6 text-white" fill="white" />
            )}
          </button>
          <button
            disabled={isRecording}
            onClick={() => setIsRecording(true)}
            className="p-3 rounded-full bg-bg-secondary border border-border-subtle hover:border-accent/50 transition-colors disabled:opacity-50 relative"
            title="Download Video"
          >
            {isRecording ? (
              <Loader2 className="w-5 h-5 text-accent animate-spin" />
            ) : (
              <Download className="w-5 h-5 text-text-secondary" />
            )}
          </button>
        </div>

        {isRecording && (
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between text-sm text-text-secondary mb-2">
              <span>Recording video...</span>
              <span>{Math.round(recordingProgress)}%</span>
            </div>
            <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${recordingProgress}%` }}
              />
            </div>
          </div>
        )}

        {!isRecording && (
          <div className="text-center max-w-2xl">
            <p className="text-text-secondary">
              This 30-second video explains how RankPulse helps you track your SEO rankings across
              multiple Google datacenters and monitor AI search visibility.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
