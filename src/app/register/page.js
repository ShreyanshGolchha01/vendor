'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authAPI } from '@/lib/api';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, Tag, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'vendor',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authAPI.register(
        form.name,
        form.email,
        form.phone,
        form.password,
        form.role
      );
      router.push('/login');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4 text-slate-100 relative overflow-hidden py-12">
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[150px]" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-card p-8 sm:p-10 rounded-2xl w-full max-w-md z-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300 mb-2">
            Identity Registry
          </h1>
          <p className="text-slate-400 text-sm">Register a new neural pathway.</p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-6 flex items-center justify-center">
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300 ml-1">Entity Name</label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Neon Corp." className="w-full glass-input rounded-xl pl-11 pr-4 py-3" required />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300 ml-1">Comms Protocol (Email)</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="secure@neon.corp" className="w-full glass-input rounded-xl pl-11 pr-4 py-3" required />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300 ml-1">Frequency (Phone)</label>
            <div className="relative">
              <Phone className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="987-654-3210" className="w-full glass-input rounded-xl pl-11 pr-4 py-3" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300 ml-1">Access Key</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" className="w-full glass-input rounded-xl pl-11 pr-4 py-3" required />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-300 ml-1">Clearance Level (Role)</label>
            <div className="relative">
              <Tag className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none select-none" />
              <select name="role" value={form.role} onChange={handleChange} className="w-full glass-input rounded-xl pl-11 pr-4 py-3 appearance-none">
                <option value="vendor" className="bg-slate-900">Vendor</option>
                <option value="driver" className="bg-slate-900">Driver</option>
                <option value="dispatcher" className="bg-slate-900">Dispatcher</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3.5 rounded-xl font-semibold mt-4 transition-all flex justify-center items-center gap-2 disabled:opacity-50 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            {loading ? 'Initializing...' : <><ArrowRight className="w-4 h-4" /> Finalize Registry</>}
          </button>

          <p className="text-center text-sm text-slate-400 mt-3">
            Already mapped?{' '}
            <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
              Establish Link
            </Link>
          </p>
        </form>
      </motion.div>
    </main>
  );
}