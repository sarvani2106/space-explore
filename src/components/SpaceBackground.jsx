import React, { useMemo } from 'react';

/**
 * Animated space starfield background with 3 parallax layers.
 * Renders behind all pages as a fixed, non-interactive backdrop.
 */
export default function SpaceBackground() {
  // Generate star layers with useMemo to avoid recalculating on every render
  const layers = useMemo(() => {
    const createStars = (count, minSize, maxSize) =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: minSize + Math.random() * (maxSize - minSize),
        delay: Math.random() * 5,
        duration: 2 + Math.random() * 4,
        opacity: 0.3 + Math.random() * 0.7,
      }));

    return {
      far: createStars(80, 1, 2),
      mid: createStars(40, 2, 3),
      near: createStars(15, 3, 4.5),
    };
  }, []);

  // Decorative floating planets
  const planets = useMemo(() => [
    { x: 8, y: 15, size: 30, color: 'rgba(124, 58, 237, 0.15)', delay: 0 },
    { x: 85, y: 25, size: 45, color: 'rgba(6, 182, 212, 0.1)', delay: 1.5 },
    { x: 75, y: 75, size: 25, color: 'rgba(244, 114, 182, 0.12)', delay: 3 },
    { x: 15, y: 80, size: 35, color: 'rgba(251, 191, 36, 0.08)', delay: 2 },
  ], []);

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
      {/* Nebula gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(124, 58, 237, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 60%, rgba(6, 182, 212, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 90%, rgba(244, 114, 182, 0.05) 0%, transparent 50%)
          `,
        }}
      />

      {/* Far stars - tiny, fast twinkle */}
      <div className="stars-layer">
        {layers.far.map((star) => (
          <div
            key={`far-${star.id}`}
            className="star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Mid stars - medium size, medium speed */}
      <div className="stars-layer">
        {layers.mid.map((star) => (
          <div
            key={`mid-${star.id}`}
            className="star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animation: `twinkle ${star.duration + 1}s ease-in-out ${star.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Near stars - large, slow glow */}
      <div className="stars-layer">
        {layers.near.map((star) => (
          <div
            key={`near-${star.id}`}
            className="star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animation: `twinkle ${star.duration + 2}s ease-in-out ${star.delay}s infinite`,
              boxShadow: `0 0 ${star.size * 2}px rgba(255, 255, 255, 0.3)`,
            }}
          />
        ))}
      </div>

      {/* Decorative floating planets */}
      {planets.map((planet, i) => (
        <div
          key={`planet-${i}`}
          style={{
            position: 'absolute',
            left: `${planet.x}%`,
            top: `${planet.y}%`,
            width: `${planet.size}px`,
            height: `${planet.size}px`,
            borderRadius: '50%',
            background: planet.color,
            animation: `float-gentle 6s ease-in-out ${planet.delay}s infinite`,
            boxShadow: `0 0 ${planet.size}px ${planet.color}`,
          }}
        />
      ))}
    </div>
  );
}
