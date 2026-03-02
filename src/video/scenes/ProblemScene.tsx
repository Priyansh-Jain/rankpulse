import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { Globe, AlertTriangle } from 'lucide-react';

export const ProblemScene: React.FC = () => {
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

  const card1Spring = spring({
    frame: frame - 20,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const card2Spring = spring({
    frame: frame - 35,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const card3Spring = spring({
    frame: frame - 50,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const warningOpacity = interpolate(frame, [80, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const warningY = spring({
    frame: frame - 80,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  const rankCards = [
    { location: 'New York', rank: 3, color: '#10B981' },
    { location: 'London', rank: 8, color: '#F59E0B' },
    { location: 'Tokyo', rank: 15, color: '#EF4444' },
  ];

  const pulseAnimation = Math.sin(frame * 0.1) * 3;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #0A0F1A 0%, #111827 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 80,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
          width: '100%',
        }}
      >
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${interpolate(titleY, [0, 1], [50, 0])}px)`,
          }}
        >
          <h2
            style={{
              fontSize: 58,
              fontWeight: 700,
              color: 'white',
              margin: 0,
              textAlign: 'center',
            }}
          >
            Your ranking varies by{' '}
            <span style={{ color: '#F59E0B' }}>location</span>
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 32,
            justifyContent: 'center',
          }}
        >
          {rankCards.map((card, index) => {
            const cardSpring = index === 0 ? card1Spring : index === 1 ? card2Spring : card3Spring;
            const scale = interpolate(cardSpring, [0, 1], [0.5, 1]);
            const opacity = interpolate(cardSpring, [0, 1], [0, 1]);

            return (
              <div
                key={card.location}
                style={{
                  transform: `scale(${scale})`,
                  opacity,
                  backgroundColor: '#1E293B',
                  borderRadius: 24,
                  padding: 32,
                  width: 260,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                  border: `2px solid ${card.color}40`,
                  boxShadow: `0 20px 60px ${card.color}20`,
                }}
              >
                <Globe size={44} color={card.color} />
                <p
                  style={{
                    fontSize: 22,
                    color: '#94A3B8',
                    margin: 0,
                  }}
                >
                  {card.location}
                </p>
                <span
                  style={{
                    fontSize: 64,
                    fontWeight: 700,
                    color: card.color,
                    transform: `translateY(${pulseAnimation}px)`,
                    lineHeight: 1,
                  }}
                >
                  #{card.rank}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            opacity: warningOpacity,
            transform: `translateY(${interpolate(warningY, [0, 1], [20, 0])}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            backgroundColor: '#FEF3C7',
            padding: '18px 36px',
            borderRadius: 14,
            boxShadow: '0 10px 40px rgba(217, 119, 6, 0.2)',
          }}
        >
          <AlertTriangle size={28} color="#D97706" />
          <p
            style={{
              fontSize: 26,
              color: '#92400E',
              margin: 0,
              fontWeight: 600,
            }}
          >
            Traditional rank trackers only show one datacenter
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};
