'use client';

import { useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { vendorsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { UserPlus, User, Mail, Phone, Lock, Building2, FileText, MapPin, Map, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NewVendorPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    companyName: '',
    gstNumber: '',
    address: '',
    city: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await vendorsAPI.create(
        {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          companyName: form.companyName,
          gstNumber: form.gstNumber,
          address: form.address,
          city: form.city,
        },
        user?.token
      );
      router.push('/vendors');
    } catch (err) {
      setError(err.message || 'Failed to register vendor entity');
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
        className="max-w-4xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <UserPlus className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            Register Vendor Entity
          </h2>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6">
            {error}
          </motion.div>
        )}

        <div className="glass-card rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-8 relative z-10">

            {/* Auth Information */}
            <div>
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-700/50 pb-2">Authentication Credentials</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Representative Name</label>
                  <div className="relative">
                    <User className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Rajesh Enterprises"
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
                      placeholder="vendor@example.com"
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
                  <label className="text-sm font-semibold text-slate-300 ml-1">Initial Password Token</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Authorize clearance code"
                      className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Corporate Information */}
            <div>
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-700/50 pb-2">Corporate Taxonomy</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Corporate Alias</label>
                  <div className="relative">
                    <Building2 className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="companyName"
                      value={form.companyName}
                      onChange={handleChange}
                      placeholder="e.g. ABC Traders"
                      className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Govt. Taxonomy (GST)</label>
                  <div className="relative">
                    <FileText className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="gstNumber"
                      value={form.gstNumber}
                      onChange={handleChange}
                      placeholder="e.g. GST123456"
                      className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-300 ml-1">HQ Address</label>
                  <div className="relative">
                    <MapPin className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="e.g. 12 MG Road"
                      className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Base Sector (City)</label>
                  <div className="relative">
                    <Map className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="e.g. Delhi"
                      className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full md:w-auto md:ml-auto bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all flex justify-center items-center gap-2 disabled:opacity-50 shadow-[0_0_15px_rgba(37,99,235,0.3)]"
            >
              {loading ? 'Registering...' : <><ArrowRight className="w-5 h-5" /> Execute Registration</>}
            </button>

          </form>
        </div>
      </motion.div>
    </PageWrapper>
  );
}