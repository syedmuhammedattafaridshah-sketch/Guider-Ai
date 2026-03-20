import React, { useEffect, useState } from 'react';

export const ParticleBackground: React.FC = () => {
  const [particles, setParticles] = useState<{ id: number; left: string; delay: string; duration: string }[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 10}s`,
      duration: `${10 + Math.random() * 20}s`,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            animation: `float ${p.duration} linear infinite`,
            animationDelay: p.delay,
            bottom: '-10px',
          }}
        />
      ))}
    </div>
  );
};
