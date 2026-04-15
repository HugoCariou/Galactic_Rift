'use client';

import { motion } from 'framer-motion';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-deep)]">
      <div className="relative">
        {/* Pulsing ring */}
        <motion.div
          className="w-24 h-24 rounded-full border-2 border-blue-500/30"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        {/* Spinning element */}
        <motion.div
          className="absolute inset-0 border-t-2 border-blue-500 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
        
        {/* Central glow */}
        <div className="absolute inset-4 rounded-full bg-blue-500/10 blur-xl animate-pulse" />
      </div>
      
      <p className="mt-8 font-display text-xs font-bold tracking-[0.2em] text-blue-400 animate-pulse">
        ACCÃˆS AU RIFT...
      </p>
    </div>
  );
}
