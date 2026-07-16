import React from 'react';
import { motion } from 'framer-motion';

/**
 * Guided shape tracing component with checkpoint nodes.
 * Renders dotted path with checkpoints that light up on proximity.
 */
export default function ShapeTracer({ shape, checkpoints = [], activeIndex = 0, completedIndices = [], pointerPosition }) {
  const completionPercent = checkpoints.length > 0
    ? Math.round((completedIndices.length / checkpoints.length) * 100)
    : 0;

  const shapeNames = {
    circle: 'Circle ⭕',
    triangle: 'Triangle 🔺',
    square: 'Square 🟦',
  };

  return (
    <div className="relative w-full h-full">
      {/* Shape label */}
      <motion.div
        className="absolute top-4 left-1/2 -translate-x-1/2 text-center z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="text-xl font-bold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
          Trace the {shapeNames[shape] || shape}!
        </h3>
        <p className="text-sm text-nebula-300 mt-1">
          {completionPercent}% Complete
        </p>
      </motion.div>

      {/* SVG connecting lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
        {checkpoints.map((cp, i) => {
          const next = checkpoints[(i + 1) % checkpoints.length];
          const isCompleted = completedIndices.includes(i) && completedIndices.includes((i + 1) % checkpoints.length);
          return (
            <line
              key={`line-${i}`}
              x1={cp.x}
              y1={cp.y}
              x2={next.x}
              y2={next.y}
              stroke={isCompleted ? '#34d399' : 'rgba(124, 58, 237, 0.3)'}
              strokeWidth={isCompleted ? 3 : 2}
              strokeDasharray={isCompleted ? 'none' : '6 4'}
            />
          );
        })}
      </svg>

      {/* Checkpoint dots */}
      {checkpoints.map((cp, i) => {
        const isActive = i === activeIndex;
        const isCompleted = completedIndices.includes(i);

        return (
          <motion.div
            key={`cp-${i}`}
            className={`checkpoint ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
            style={{
              left: cp.x - 10,
              top: cp.y - 10,
              zIndex: 2,
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.05 }}
          >
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-nebula-400/60">
              {i + 1}
            </span>
          </motion.div>
        );
      })}

      {/* Pointer indicator */}
      {pointerPosition && (
        <motion.div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: pointerPosition.x - 12,
            top: pointerPosition.y - 12,
            width: 24,
            height: 24,
            background: 'radial-gradient(circle, rgba(251, 191, 36, 0.6), transparent)',
            border: '2px solid rgba(251, 191, 36, 0.8)',
            boxShadow: '0 0 16px rgba(251, 191, 36, 0.4)',
            zIndex: 5,
          }}
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            repeat: Infinity,
            duration: 1.5,
          }}
        />
      )}

      {/* Completion progress bar at bottom */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-48">
        <div className="progress-track h-3">
          <motion.div
            className="progress-fill h-3"
            animate={{ width: `${completionPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}
