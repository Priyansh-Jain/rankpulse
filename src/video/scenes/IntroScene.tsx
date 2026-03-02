import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { BarChart3 } from 'lucide-react';

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const logoRotation = interpolate(frame, [0, 30], [-180, 0], {
    extrapolateRight: 'clamp',
  });

  const titleOpacity = interpolate(frame, [30, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const titleY = spring({
    frame: frame - 30,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const subtitleOpacity = interpolate(frame, [50, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const subtitleY = spring({
    frame: frame - 50,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const gradientPosition = interpolate(frame, [0, 120], [0, 100], {
    extrapolateRight: 'clamp',
  });

  const glowOpacity = interpolate(frame, [0, 60, 90, 120], [0, 0.8, 0.8, 0], {
    extrapolateRight: 'clamp',
  });

  const particleCount = 20;
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * Math.PI * 2;
    const radius = interpolate(frame, [20, 60], [0, 200 + Math.random() * 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const x = Math.cos(angle + frame * 0.02) * radius;
    const y = Math.sin(angle + frame * 0.02) * radius;
    const opacity = interpolate(frame, [20, 40, 80, 100], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const size = 4 + Math.random() * 4;
    return { x, y, opacity, size };
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, #1a2744 0%, #0A0F1A ${gradientPosition}%)`,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
          opacity: glowOpacity,
          filter: 'blur(60px)',
        }}
      />

      {particles.map((particle, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: particle.size,
            height: particle.size,
            borderRadius: '50%',
            backgroundColor: i % 2 === 0 ? '#3B82F6' : '#10B981',
            opacity: particle.opacity * 0.6,
            transform: `translate(${particle.x}px, ${particle.y}px)`,
            boxShadow: `0 0 ${particle.size * 2}px ${i % 2 === 0 ? '#3B82F6' : '#10B981'}`,
          }}
        />
      ))}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 32,
        }}
      >
        <div
          style={{
            transform: `scale(${logoScale}) rotate(${logoRotation}deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 140,
            height: 140,
            borderRadius: 28,
            background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
            boxShadow: '0 20px 60px rgba(59, 130, 246, 0.5), 0 0 100px rgba(59, 130, 246, 0.3)',
          }}
        >
          <BarChart3 size={80} color="white" strokeWidth={2} />
        </div>

        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${interpolate(titleY, [0, 1], [40, 0])}px)`,
          }}
        >
          <h1
            style={{
              fontSize: 96,
              fontWeight: 700,
              color: 'white',
              margin: 0,
              letterSpacing: '-2px',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
            }}
          >
            RankPulse
          </h1>
        </div>

        <div
          style={{
            opacity: subtitleOpacity,
            transform: `translateY(${interpolate(subtitleY, [0, 1], [30, 0])}px)`,
          }}
        >
          <p
            style={{
              fontSize: 32,
              color: '#94A3B8',
              margin: 0,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            Multi-Datacenter SEO Intelligence
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};
