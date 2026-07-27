import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

export function Button({ className, variant = 'default', children, ...props }) {
  const baseStyles = 'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[var(--color-electric-blue)] focus:ring-offset-2 focus:ring-offset-[var(--color-navy)] disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    default: 'bg-gradient-to-r from-[var(--color-electric-blue)] to-[var(--color-violet)] text-white hover:opacity-90 shadow-[0_0_15px_rgba(59,130,246,0.5)]',
    outline: 'glass-button text-white hover:bg-white/10',
    ghost: 'hover:bg-white/10 text-white',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
      className={cn(baseStyles, variants[variant], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
