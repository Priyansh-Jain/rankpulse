import { AbsoluteFill, Series, Audio, staticFile, interpolate, useCurrentFrame } from 'remotion';
import { IntroScene } from './scenes/IntroScene';
import { ProblemScene } from './scenes/ProblemScene';
import { MultiDCScene } from './scenes/MultiDCScene';
import { AIVisibilityScene } from './scenes/AIVisibilityScene';
import { InstantCheckScene } from './scenes/InstantCheckScene';
import { FeaturesOverviewScene } from './scenes/FeaturesOverviewScene';
import { OutroScene } from './scenes/OutroScene';

const BACKGROUND_COLOR = '#0A0F1A';
const TOTAL_FRAMES = 900;

export const RankPulseExplainer: React.FC = () => {
  const frame = useCurrentFrame();

  const musicVolume = interpolate(
    frame,
    [0, 30, TOTAL_FRAMES - 60, TOTAL_FRAMES],
    [0, 0.4, 0.4, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: BACKGROUND_COLOR }}>
      <Audio
        src={staticFile('background-music.mp3')}
        volume={musicVolume}
        loop
      />

      <Series>
        <Series.Sequence durationInFrames={120}>
          <IntroScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={150}>
          <ProblemScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={180}>
          <MultiDCScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={150}>
          <AIVisibilityScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={120}>
          <InstantCheckScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={90}>
          <FeaturesOverviewScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={90}>
          <OutroScene />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
