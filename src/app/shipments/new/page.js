'use client';

import { useState, useEffect } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { shipmentsAPI, vendorsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { PackagePlus, MapPin, Box, Weight, Phone, ArrowRight, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NewShipmentPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [vendors, setVendors] = useState([]);
  const isAdminOrDispatcher = ['admin', 'dispatcher'].includes(user?.role);

  const [form, setForm] = useState({
    vendorId: '',
    pickupAddress: '',
    dropAddress: '',
    itemDescription: '',
    weightKg: '',
    contactPhone: '',
  });

  useEffect(() => {
    if (isAdminOrDispatcher && user?.token) {
      vendorsAPI.getAll(user.token).then(setVendors).catch(() => {});
    }
  }, [user, isAdminOrDispatcher]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        pickupAddress: form.pickupAddress,
        dropAddress: form.dropAddress,
        itemDescription: form.itemDescription,
        weightKg: form.weightKg,
        contactPhone: form.contactPhone,
      };
      if (isAdminOrDispatcher) {
        payload.vendorId = parseInt(form.vendorId);
      }
      await shipmentsAPI.create(payload, user?.token);
      router.push('/shipments');
    } catch (err) {
      setError(err.message || 'Failed to create transmission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper allowedRoles={['admin', 'dispatcher', 'vendor']}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl mx-auto"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <PackagePlus className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            Initialize Transmission
          </h2>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6">
            {error}
          </motion.div>
        )}

        <div className="glass-card rounded-2xl p-6 md:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            {isAdminOrDispatcher && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-300 ml-1">Assign Vendor</label>
                <div className="relative">
                  <Building2 className="w-5 h-5 text-slate-500 absolute left-3.5 top-3 pointer-events-none" />
                  <select
                    name="vendorId"
                    value={form.vendorId}
                    onChange={handleChange}
                    className="w-full glass-input rounded-xl pl-11 pr-4 py-3 appearance-none cursor-pointer"
                    required
                  >
                    <option value="" className="bg-slate-900">Select a Vendor...</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id} className="bg-slate-900">
                        VND-{String(v.id).padStart(4, '0')} — {v.companyName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Origin Coordinates</label>
              <div className="relative">
                <MapPin className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="pickupAddress"
                  value={form.pickupAddress}
                  onChange={handleChange}
                  placeholder="e.g. 12 MG Road, Delhi"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Destination Coordinates</label>
              <div className="relative">
                <MapPin className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="dropAddress"
                  value={form.dropAddress}
                  onChange={handleChange}
                  placeholder="e.g. 45 Ring Road, Mumbai"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-300 ml-1">Cargo Details</label>
              <div className="relative">
                <Box className="w-5 h-5 text-slate-500 absolute left-3.5 top-3" />
                <textarea
                  name="itemDescription"
                  value={form.itemDescription}
                  onChange={handleChange}
                  placeholder="e.g. Electronic goods, fragile"
                  rows={3}
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3 resize-none"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-300 ml-1">Mass (kg)</label>
                <div className="relative">
                  <Weight className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    name="weightKg"
                    value={form.weightKg}
                    onChange={handleChange}
                    placeholder="e.g. 50"
                    className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                    required
                  />
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-300 ml-1">Receiver Comms (Phone)</label>
                <div className="relative">
                  <Phone className="w-5 h-5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    name="contactPhone"
                    value={form.contactPhone}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    className="w-full glass-input rounded-xl pl-11 pr-4 py-3"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-semibold transition-all flex justify-center items-center gap-2 disabled:opacity-50 shadow-[0_0_15px_rgba(37,99,235,0.3)]"
            >
              {loading ? 'Initializing...' : <><ArrowRight className="w-5 h-5" /> Execute Manifest</>}
            </button>

          </form>
        </div>
      </motion.div>
    </PageWrapper>
  );
}