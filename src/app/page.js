'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Truck, ArrowRight, ShieldCheck, Activity } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden text-slate-100">
      
      {/* Background glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]" />

      <div className="z-10 w-full max-w-5xl px-6 flex flex-col pt-20">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <div className="flex justify-center mb-6">
            <div className="p-4 glass-card rounded-2xl bg-blue-500/10 border-blue-500/30">
              <Truck className="w-12 h-12 text-blue-400" />
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            Logistics, <span className="text-gradient">Elevated.</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            A comprehensive, high-performance platform to manage vendors, drivers, shipments, and real-time operations securely.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20"
        >
          <Link href="/login" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.4)] text-white px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all">
              Initialize System <ArrowRight className="w-5 h-5" />
            </button>
          </Link>
          <Link href="/register" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto glass-card hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-semibold transition-all">
              Request Access
            </button>
          </Link>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <div className="glass-card p-6 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform duration-300">
            <Activity className="w-8 h-8 text-cyan-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Real-time Tracking</h3>
            <p className="text-slate-400 text-sm">Monitor shipments and active drivers globally with multi-status validation.</p>
          </div>
          
          <div className="glass-card p-6 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform duration-300">
            <ShieldCheck className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Role-based Access</h3>
            <p className="text-slate-400 text-sm">Secure architecture isolating views between Admins, Dispatchers, and Drivers.</p>
          </div>

          <div className="glass-card p-6 rounded-2xl flex flex-col hover:-translate-y-1 transition-transform duration-300 md:col-span-2 lg:col-span-1">
            <Truck className="w-8 h-8 text-indigo-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Fleet Management</h3>
            <p className="text-slate-400 text-sm">Centralized orchestration of vehicles, vendors, and dynamic invoice generation.</p>
          </div>
        </motion.div>

      </div>
    </main>
  );
}