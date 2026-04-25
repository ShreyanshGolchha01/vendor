'use client';

import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { motion } from 'framer-motion';

export default function PageWrapper({ children, title, allowedRoles = [] }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <div className="min-h-screen text-slate-100">
        <Navbar />
        <main className="p-4 md:p-8 pt-24 md:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="max-w-7xl mx-auto"
          >
            {title && (
              <h2 className="text-3xl font-bold mb-8 text-gradient inline-block">
                {title}
              </h2>
            )}
            {children}
          </motion.div>
        </main>
      </div>
    </ProtectedRoute>
  );
}