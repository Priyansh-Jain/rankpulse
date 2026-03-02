import { Player } from '@remotion/player';
import { RankPulseExplainer } from '../video/RankPulseExplainer';
import { useRef, useEffect } from 'react';
import type { PlayerRef } from '@remotion/player';

interface Props {
  isPlaying: boolean;
  setIsPlaying: (v: boolean) => void;
  isRecording: boolean;
  setIsRecording: (v: boolean) => void;
  recordingProgress: number;
  setRecordingProgress: (v: number) => void;
}

export default function RemotionPlayerWrapper({
  isPlaying,
  setIsPlaying,
}: Props) {
  const playerRef = useRef<PlayerRef>(null);
  const isInternalUpdate = useRef(false);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onPause = () => { isInternalUpdate.current = true; setIsPlaying(false); };
    const onPlay = () => { isInternalUpdate.current = true; setIsPlaying(true); };
    const onEnded = () => { isInternalUpdate.current = true; setIsPlaying(false); };
    player.addEventListener('pause', onPause);
    player.addEventListener('play', onPlay);
    player.addEventListener('ended', onEnded);
    return () => {
      player.removeEventListener('pause', onPause);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('ended', onEnded);
    };
  }, [setIsPlaying]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }
    if (isPlaying) {
      player.play();
    } else {
      player.pause();
      player.seekTo(0);
    }
  }, [isPlaying]);

  return (
    <Player
      ref={playerRef}
      component={RankPulseExplainer}
      durationInFrames={900}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={30}
      style={{ width: '100%', height: '100%' }}
      controls
    />
  );
}
