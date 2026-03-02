import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { Server, Check } from 'lucide-react';

const DATACENTERS = [
  { name: 'US-East', position: { x: 280, y: 200 }, rank: 4 },
  { name: 'US-West', position: { x: 180, y: 280 }, rank: 5 },
  { name: 'EU-West', position: { x: 520, y: 180 }, rank: 3 },
  { name: 'EU-Central', position: { x: 580, y: 240 }, rank: 4 },
  { name: 'UK', position: { x: 500, y: 150 }, rank: 4 },
  { name: 'Asia-East', position: { x: 800, y: 280 }, rank: 6 },
  { name: 'Asia-South', position: { x: 700, y: 340 }, rank: 5 },
  { name: 'Japan', position: { x: 860, y: 240 }, rank: 5 },
  { name: 'Australia', position: { x: 840, y: 420 }, rank: 7 },
  { name: 'Brazil', position: { x: 340, y: 400 }, rank: 6 },
];

export const MultiDCScene: React.FC = () => {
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

  const mapOpacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const consensusSpring = spring({
    frame: frame - 120,
    fps,
    config: { damping: 12, stiffness: 80 },
  });

  const consensusScale = interpolate(consensusSpring, [0, 1], [0.8, 1]);
  const consensusOpacity = interpolate(consensusSpring, [0, 1], [0, 1]);

  const pulseSize = 6 + Math.sin(frame * 0.15) * 2;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #0A0F1A 0%, #111827 100%)',
        justifyContent: 'flex-start',
        alignItems: 'center',
        padding: '60px 100px',
      }}
    >
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateY(${interpolate(titleY, [0, 1], [50, 0])}px)`,
          marginBottom: 40,
        }}
      >
        <h2
          style={{
            fontSize: 56,
            fontWeight: 700,
            color: 'white',
            margin: 0,
            textAlign: 'center',
          }}
        >
          Track rankings across{' '}
          <span style={{ color: '#3B82F6' }}>15 datacenters</span>
        </h2>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 60,
          alignItems: 'center',
          width: '100%',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 1000,
            height: 500,
            opacity: mapOpacity,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
              borderRadius: 24,
              border: '1px solid #334155',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
                `,
                backgroundSize: '50px 50px',
              }}
            />

            {DATACENTERS.map((dc, index) => {
              const dcDelay = 40 + index * 8;
              const dcSpring = spring({
                frame: frame - dcDelay,
                fps,
                config: { damping: 10, stiffness: 120 },
              });
              const dcScale = interpolate(dcSpring, [0, 1], [0, 1]);
              const dcOpacity = interpolate(dcSpring, [0, 1], [0, 1]);

              const isChecked = frame > dcDelay + 30;
              const checkOpacity = interpolate(
                frame,
                [dcDelay + 30, dcDelay + 40],
                [0, 1],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              );

              return (
                <div
                  key={dc.name}
                  style={{
                    position: 'absolute',
                    left: dc.position.x,
                    top: dc.position.y,
                    transform: `translate(-50%, -50%) scale(${dcScale})`,
                    opacity: dcOpacity,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 12,
                        backgroundColor: '#1E40AF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)',
                      }}
                    >
                      <Server size={24} color="white" />
                    </div>
                    {isChecked && (
                      <div
                        style={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          backgroundColor: '#10B981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: checkOpacity,
                          boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
                        }}
                      >
                        <Check size={14} color="white" strokeWidth={3} />
                      </div>
                    )}
                    <div
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 50 + pulseSize * 4,
                        height: 50 + pulseSize * 4,
                        borderRadius: 16,
                        border: '2px solid rgba(59, 130, 246, 0.3)',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 14,
                      color: '#94A3B8',
                      fontWeight: 500,
                    }}
                  >
                    {dc.name}
                  </span>
                  <span
                    style={{
                      fontSize: 18,
                      color: '#3B82F6',
                      fontWeight: 700,
                    }}
                  >
                    #{dc.rank}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            transform: `scale(${consensusScale})`,
            opacity: consensusOpacity,
            backgroundColor: '#1E293B',
            borderRadius: 24,
            padding: 40,
            border: '2px solid #3B82F6',
            boxShadow: '0 20px 60px rgba(59, 130, 246, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <p
            style={{
              fontSize: 20,
              color: '#94A3B8',
              margin: 0,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Consensus Rank
          </p>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              color: '#10B981',
              lineHeight: 1,
            }}
          >
            #4
          </div>
          <p
            style={{
              fontSize: 18,
              color: '#64748B',
              margin: 0,
            }}
          >
            Median across 15 DCs
          </p>
          <div
            style={{
              display: 'flex',
              gap: 20,
              marginTop: 16,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>Min</p>
              <p style={{ fontSize: 24, color: '#10B981', margin: 0, fontWeight: 600 }}>#3</p>
            </div>
            <div
              style={{
                width: 1,
                backgroundColor: '#334155',
              }}
            />
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 14, color: '#64748B', margin: 0 }}>Max</p>
              <p style={{ fontSize: 24, color: '#F59E0B', margin: 0, fontWeight: 600 }}>#7</p>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
