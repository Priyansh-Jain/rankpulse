import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { TrendingUp, Zap, Bot, FileSearch, Bell, BarChart3 } from 'lucide-react';

const FEATURES = [
  {
    icon: TrendingUp,
    title: 'Rank Tracking',
    description: '15 datacenters',
    color: '#3B82F6',
  },
  {
    icon: Zap,
    title: 'Instant Checks',
    description: 'Real-time results',
    color: '#F59E0B',
  },
  {
    icon: Bot,
    title: 'AI Visibility',
    description: '4 platforms',
    color: '#8B5CF6',
  },
  {
    icon: FileSearch,
    title: 'Index Health',
    description: '300 URLs/project',
    color: '#10B981',
  },
  {
    icon: Bell,
    title: 'Smart Alerts',
    description: 'Rank changes',
    color: '#EF4444',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'Deep insights',
    color: '#06B6D4',
  },
];

export const FeaturesOverviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const titleY = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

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
          gap: 50,
          width: '100%',
        }}
      >
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${interpolate(titleY, [0, 1], [40, 0])}px)`,
          }}
        >
          <h2
            style={{
              fontSize: 52,
              fontWeight: 700,
              color: 'white',
              margin: 0,
              textAlign: 'center',
            }}
          >
            Everything you need for{' '}
            <span
              style={{
                background: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              SEO success
            </span>
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 30,
            width: '100%',
            maxWidth: 1200,
          }}
        >
          {FEATURES.map((feature, index) => {
            const cardDelay = 15 + index * 8;
            const cardSpring = spring({
              frame: frame - cardDelay,
              fps,
              config: { damping: 12, stiffness: 100 },
            });
            const cardScale = interpolate(cardSpring, [0, 1], [0.8, 1]);
            const cardOpacity = interpolate(cardSpring, [0, 1], [0, 1]);
            const cardY = interpolate(cardSpring, [0, 1], [30, 0]);

            const IconComponent = feature.icon;

            return (
              <div
                key={feature.title}
                style={{
                  transform: `scale(${cardScale}) translateY(${cardY}px)`,
                  opacity: cardOpacity,
                  backgroundColor: '#1E293B',
                  borderRadius: 20,
                  padding: 32,
                  border: `1px solid ${feature.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  boxShadow: `0 10px 40px ${feature.color}10`,
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 16,
                    backgroundColor: `${feature.color}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <IconComponent size={32} color={feature.color} />
                </div>
                <div>
                  <p
                    style={{
                      fontSize: 22,
                      fontWeight: 600,
                      color: 'white',
                      margin: 0,
                      marginBottom: 4,
                    }}
                  >
                    {feature.title}
                  </p>
                  <p
                    style={{
                      fontSize: 16,
                      color: '#64748B',
                      margin: 0,
                    }}
                  >
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
