import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

export function Card({ className, children, ...props }) {
  return (
    <motion.div
      whileHover={{ scale: 1.01, boxShadow: '0 0 15px rgba(59, 130, 246, 0.3)' }}
      transition={{ duration: 0.2 }}
      className={cn('glass-card rounded-2xl p-6 relative overflow-hidden', className)}
      {...props}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-electric-blue)]/5 to-[var(--color-violet)]/5 pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
