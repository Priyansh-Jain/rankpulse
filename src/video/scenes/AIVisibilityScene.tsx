import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { Bot, Sparkles } from 'lucide-react';

const AI_PLATFORMS = [
  { name: 'ChatGPT', score: 78, color: '#10B981' },
  { name: 'Gemini', score: 65, color: '#3B82F6' },
  { name: 'Perplexity', score: 82, color: '#8B5CF6' },
  { name: 'Google AI', score: 71, color: '#F59E0B' },
];

export const AIVisibilityScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const titleY = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const subtitleOpacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const overallScoreSpring = spring({
    frame: frame - 100,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  const overallScore = Math.round(interpolate(overallScoreSpring, [0, 1], [0, 74]));

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #0A0F1A 0%, #1E1B4B 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 100,
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 50,
          width: '100%',
          zIndex: 1,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              opacity: titleOpacity,
              transform: `translateY(${interpolate(titleY, [0, 1], [50, 0])}px)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              marginBottom: 16,
            }}
          >
            <Sparkles size={48} color="#8B5CF6" />
            <h2
              style={{
                fontSize: 56,
                fontWeight: 700,
                color: 'white',
                margin: 0,
              }}
            >
              AI Search Visibility
            </h2>
          </div>
          <p
            style={{
              fontSize: 28,
              color: '#94A3B8',
              margin: 0,
              opacity: subtitleOpacity,
            }}
          >
            Track your brand across AI platforms
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 40,
            width: '100%',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: '#1E293B',
              borderRadius: 24,
              padding: 40,
              flex: 1,
              maxWidth: 700,
              border: '1px solid #334155',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              {AI_PLATFORMS.map((platform, index) => {
                const barDelay = 40 + index * 20;
                const barProgress = interpolate(
                  frame,
                  [barDelay, barDelay + 40],
                  [0, platform.score],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                );

                const labelOpacity = interpolate(
                  frame,
                  [barDelay, barDelay + 10],
                  [0, 1],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                );

                return (
                  <div key={platform.name} style={{ opacity: labelOpacity }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Bot size={24} color={platform.color} />
                        <span
                          style={{
                            fontSize: 22,
                            color: '#E2E8F0',
                            fontWeight: 500,
                          }}
                        >
                          {platform.name}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 22,
                          color: platform.color,
                          fontWeight: 700,
                        }}
                      >
                        {Math.round(barProgress)}%
                      </span>
                    </div>
                    <div
                      style={{
                        height: 16,
                        backgroundColor: '#0F172A',
                        borderRadius: 8,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${barProgress}%`,
                          backgroundColor: platform.color,
                          borderRadius: 8,
                          boxShadow: `0 0 20px ${platform.color}60`,
                          transition: 'width 0.1s ease-out',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#1E293B',
              borderRadius: 24,
              padding: 40,
              border: '2px solid #8B5CF6',
              boxShadow: '0 20px 60px rgba(139, 92, 246, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              minWidth: 280,
            }}
          >
            <p
              style={{
                fontSize: 18,
                color: '#94A3B8',
                margin: 0,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              Overall AI Visibility
            </p>
            <div
              style={{
                position: 'relative',
                width: 180,
                height: 180,
              }}
            >
              <svg
                width="180"
                height="180"
                viewBox="0 0 180 180"
                style={{ transform: 'rotate(-90deg)' }}
              >
                <circle
                  cx="90"
                  cy="90"
                  r="80"
                  fill="none"
                  stroke="#1E1B4B"
                  strokeWidth="16"
                />
                <circle
                  cx="90"
                  cy="90"
                  r="80"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={`${(overallScore / 100) * 502} 502`}
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    fontSize: 56,
                    fontWeight: 700,
                    color: 'white',
                  }}
                >
                  {overallScore}%
                </span>
              </div>
            </div>
            <p
              style={{
                fontSize: 16,
                color: '#64748B',
                margin: 0,
                textAlign: 'center',
              }}
            >
              Citations across
              <br />4 AI platforms
            </p>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
