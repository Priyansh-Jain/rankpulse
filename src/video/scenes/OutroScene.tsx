import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { BarChart3, ArrowRight } from 'lucide-react';

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const logoScale = interpolate(logoSpring, [0, 1], [0.5, 1]);
  const logoOpacity = interpolate(logoSpring, [0, 1], [0, 1]);

  const textSpring = spring({
    frame: frame - 15,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const textOpacity = interpolate(textSpring, [0, 1], [0, 1]);
  const textY = interpolate(textSpring, [0, 1], [30, 0]);

  const ctaSpring = spring({
    frame: frame - 30,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const ctaScale = interpolate(ctaSpring, [0, 1], [0.9, 1]);
  const ctaOpacity = interpolate(ctaSpring, [0, 1], [0, 1]);

  const glowPulse = Math.sin(frame * 0.1) * 0.3 + 0.7;

  const particleCount = 30;
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * Math.PI * 2;
    const speed = 2 + (i % 3);
    const radius = ((frame * speed) % 400) + 100;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const opacity = interpolate(radius, [100, 500], [0.8, 0], {
      extrapolateRight: 'clamp',
    });
    return { x, y, opacity, size: 3 + (i % 3) };
  });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 50%, #1a2744 0%, #0A0F1A 70%)',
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
          background: `radial-gradient(circle, rgba(59, 130, 246, ${0.3 * glowPulse}) 0%, transparent 70%)`,
          filter: 'blur(80px)',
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
            opacity: particle.opacity * 0.4,
            transform: `translate(${particle.x}px, ${particle.y}px)`,
          }}
        />
      ))}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
          zIndex: 1,
        }}
      >
        <div
          style={{
            transform: `scale(${logoScale})`,
            opacity: logoOpacity,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: 24,
              background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 20px 60px rgba(59, 130, 246, ${0.5 * glowPulse})`,
            }}
          >
            <BarChart3 size={56} color="white" strokeWidth={2} />
          </div>
          <span
            style={{
              fontSize: 72,
              fontWeight: 700,
              color: 'white',
              letterSpacing: '-2px',
            }}
          >
            RankPulse
          </span>
        </div>

        <div
          style={{
            opacity: textOpacity,
            transform: `translateY(${textY}px)`,
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: 36,
              color: '#94A3B8',
              margin: 0,
              maxWidth: 700,
              lineHeight: 1.4,
            }}
          >
            See where you{' '}
            <span style={{ color: '#3B82F6', fontWeight: 600 }}>really</span>{' '}
            rank
          </p>
        </div>

        <div
          style={{
            transform: `scale(${ctaScale})`,
            opacity: ctaOpacity,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '20px 40px',
            background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
            borderRadius: 16,
            boxShadow: `0 10px 40px rgba(59, 130, 246, ${0.4 * glowPulse})`,
          }}
        >
          <span
            style={{
              fontSize: 24,
              fontWeight: 600,
              color: 'white',
            }}
          >
            Get Started Free
          </span>
          <ArrowRight size={24} color="white" />
        </div>

        <p
          style={{
            opacity: ctaOpacity,
            fontSize: 18,
            color: '#64748B',
            margin: 0,
          }}
        >
          No credit card required
        </p>
      </div>
    </AbsoluteFill>
  );
};
