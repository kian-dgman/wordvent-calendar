import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <AnimatePresence>
      {message && (
        <div className="fixed top-14 left-0 right-0 flex justify-center z-50 pointer-events-none px-4">
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="bg-cocoa-dark text-cream-50 font-display font-medium text-sm sm:text-base px-5 py-2.5 rounded-full shadow-cute-lg border border-cocoa-light/40 flex items-center justify-center text-center gap-2 max-w-sm"
          >
            <span>✨</span>
            <span>{message}</span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
