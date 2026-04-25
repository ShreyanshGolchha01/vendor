'use client';

import { useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { driversAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { IdCard, User, Mail, Phone, Lock, Contact, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NewDriverPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    licenseNumber: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await driversAPI.create(
        {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          licenseNumber: form.licenseNumber,
        },
        user?.token
      );
      router.push('/drivers');
    } catch (err) {
      setError(err.message || 'Failed to enlist driver personnel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper allowedRoles={['admin']}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <Contact className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            Enlist Driver Personnel
          </h2>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6">
            {error}
          </motion.div>
        )}

        <div className="glass-card rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-[300px] h-[300px] bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 relative z-10">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Operative Name</label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Rakesh Kumar"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Access Email</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="driver@example.com"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Comms Network (Phone)</label>
              <div className="relative">
                <Phone className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Initial Clearance Code (Password)</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Set a password"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-slate-700/50 pt-6 mt-2">
               <label className="text-sm font-semibold text-slate-300 ml-1">Govt. Verification (License ID)</label>
              <div className="relative">
                <IdCard className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="licenseNumber"
                  value={form.licenseNumber}
                  onChange={handleChange}
                  placeholder="e.g. DL1234567890"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3 font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-semibold transition-all flex justify-center items-center gap-2 disabled:opacity-50 shadow-[0_0_15px_rgba(37,99,235,0.3)]"
            >
              {loading ? 'Processing...' : <><ArrowRight className="w-5 h-5" /> Confirm Enlistment</>}
            </button>

          </form>
        </div>
      </motion.div>
    </PageWrapper>
  );
}