'use client';

import React from 'react';
import { motion } from 'motion/react';

export function MotionModalShell({
  overlayClass = 'overlay',
  panelClass = 'panel',
  children,
}: {
  overlayClass?: string;
  panelClass?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={overlayClass}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
    >
      <motion.div
        className={panelClass}
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.8 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
