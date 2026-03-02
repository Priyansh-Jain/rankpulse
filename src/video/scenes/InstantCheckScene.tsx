import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { Zap, Search, Clock } from 'lucide-react';

export const InstantCheckScene: React.FC = () => {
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

  const searchBarSpring = spring({
    frame: frame - 30,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const searchScale = interpolate(searchBarSpring, [0, 1], [0.9, 1]);
  const searchOpacity = interpolate(searchBarSpring, [0, 1], [0, 1]);

  const typingProgress = interpolate(frame, [40, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const keyword = 'best seo tools 2025';
  const typedKeyword = keyword.slice(0, Math.floor(keyword.length * typingProgress));

  const buttonGlow = Math.sin(frame * 0.2) * 0.3 + 0.7;

  const progressStart = 75;
  const progressDuration = 30;
  const progressValue = interpolate(
    frame,
    [progressStart, progressStart + progressDuration],
    [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const resultSpring = spring({
    frame: frame - 105,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  const resultScale = interpolate(resultSpring, [0, 1], [0.8, 1]);
  const resultOpacity = interpolate(resultSpring, [0, 1], [0, 1]);

  const dcCount = Math.min(15, Math.floor((frame - progressStart) / 2));

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #0A0F1A 0%, #111827 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 100,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 50,
          width: '100%',
        }}
      >
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${interpolate(titleY, [0, 1], [50, 0])}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <Zap size={48} color="#F59E0B" fill="#F59E0B" />
          <h2
            style={{
              fontSize: 56,
              fontWeight: 700,
              color: 'white',
              margin: 0,
            }}
          >
            Instant SERP Check
          </h2>
        </div>

        <div
          style={{
            transform: `scale(${searchScale})`,
            opacity: searchOpacity,
            backgroundColor: '#1E293B',
            borderRadius: 20,
            padding: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            width: 800,
            border: '2px solid #334155',
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '16px 24px',
              backgroundColor: '#0F172A',
              borderRadius: 12,
            }}
          >
            <Search size={24} color="#64748B" />
            <span
              style={{
                fontSize: 22,
                color: typedKeyword ? 'white' : '#64748B',
                fontFamily: 'monospace',
              }}
            >
              {typedKeyword || 'Enter keyword...'}
              {typingProgress < 1 && typingProgress > 0 && (
                <span
                  style={{
                    display: 'inline-block',
                    width: 2,
                    height: 24,
                    backgroundColor: '#3B82F6',
                    marginLeft: 2,
                    animation: 'blink 1s infinite',
                  }}
                />
              )}
            </span>
          </div>
          <button
            style={{
              padding: '16px 32px',
              backgroundColor: '#3B82F6',
              border: 'none',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              boxShadow: `0 0 ${30 * buttonGlow}px rgba(59, 130, 246, ${buttonGlow * 0.5})`,
            }}
          >
            <Zap size={20} color="white" fill="white" />
            <span
              style={{
                fontSize: 18,
                color: 'white',
                fontWeight: 600,
              }}
            >
              Check Now
            </span>
          </button>
        </div>

        {frame >= progressStart && frame < progressStart + progressDuration + 5 && (
          <div
            style={{
              width: 600,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={20} color="#3B82F6" />
                <span style={{ fontSize: 18, color: '#94A3B8' }}>
                  Checking {dcCount}/15 datacenters...
                </span>
              </div>
              <span style={{ fontSize: 18, color: '#3B82F6', fontWeight: 600 }}>
                {Math.round(progressValue)}%
              </span>
            </div>
            <div
              style={{
                height: 12,
                backgroundColor: '#1E293B',
                borderRadius: 6,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${progressValue}%`,
                  backgroundColor: '#3B82F6',
                  borderRadius: 6,
                  boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
                }}
              />
            </div>
          </div>
        )}

        {frame >= 105 && (
          <div
            style={{
              transform: `scale(${resultScale})`,
              opacity: resultOpacity,
              display: 'flex',
              gap: 30,
            }}
          >
            <div
              style={{
                backgroundColor: '#1E293B',
                borderRadius: 20,
                padding: 30,
                border: '2px solid #10B981',
                boxShadow: '0 20px 60px rgba(16, 185, 129, 0.2)',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: 16, color: '#64748B', margin: 0, marginBottom: 8 }}>
                Consensus Rank
              </p>
              <p style={{ fontSize: 64, color: '#10B981', margin: 0, fontWeight: 700 }}>
                #4
              </p>
            </div>
            <div
              style={{
                backgroundColor: '#1E293B',
                borderRadius: 20,
                padding: 30,
                border: '1px solid #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: 16, color: '#64748B', margin: 0, marginBottom: 8 }}>
                Spread
              </p>
              <p style={{ fontSize: 32, color: 'white', margin: 0, fontWeight: 600 }}>
                #3 - #7
              </p>
            </div>
            <div
              style={{
                backgroundColor: '#1E293B',
                borderRadius: 20,
                padding: 30,
                border: '1px solid #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: 16, color: '#64748B', margin: 0, marginBottom: 8 }}>
                Confidence
              </p>
              <p style={{ fontSize: 32, color: '#3B82F6', margin: 0, fontWeight: 600 }}>
                94%
              </p>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
