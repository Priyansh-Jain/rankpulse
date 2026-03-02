import { Composition } from 'remotion';
import { RankPulseExplainer } from './RankPulseExplainer';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RankPulseExplainer"
        component={RankPulseExplainer}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
