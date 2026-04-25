'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { vendorsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/Spinner';
import { motion } from 'framer-motion';
import { Plus, Users } from 'lucide-react';

const statusColors = {
  'Active': 'bg-green-500/10 text-green-400 border border-green-500/20',
  'Inactive': 'bg-red-500/10 text-red-400 border border-red-500/20',
};

export default function VendorsPage() {
  const { user } = useAuth();
  const canCreateVendor = user?.role === 'admin';
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const data = await vendorsAPI.getAll(user?.token);
        setVendors(data);
      } catch (err) {
        setError('Failed to load vendors');
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchVendors();
    }
  }, [user]);

  return (
    <PageWrapper allowedRoles={['admin', 'dispatcher']}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
          Vendor Directory
        </h2>
        {canCreateVendor && (
          <Link href="/vendors/new">
            <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)]">
              <Plus className="w-5 h-5" /> Register Vendor
            </button>
          </Link>
        )}
      </div>

      {loading && <div className="flex justify-center py-20"><Spinner /></div>}

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6">
          {error}
        </motion.div>
      )}

      {!loading && !error && vendors.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-12 text-center flex flex-col items-center">
          <div className="p-4 bg-slate-800/50 rounded-full mb-4">
            <Users className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Vendors Found</h3>
          <p className="text-slate-500 max-w-md">Register your first vendor to expand the network.</p>
        </motion.div>
      )}

      {!loading && vendors.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4 }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-slate-400 uppercase text-xs border-b border-slate-700/50">
                <tr>
                  <th className="px-6 py-5 font-semibold">VND ID</th>
                  <th className="px-6 py-5 font-semibold">Corporate Alias</th>
                  <th className="px-6 py-5 font-semibold">Govt. Taxonomy (GST)</th>
                  <th className="px-6 py-5 font-semibold">Location</th>
                  <th className="px-6 py-5 font-semibold">Operation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {vendors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-5 font-semibold text-blue-400">
                      VND-{String(v.id).padStart(4, '0')}
                    </td>
                    <td className="px-6 py-5 text-slate-200 font-medium">{v.companyName}</td>
                    <td className="px-6 py-5 text-slate-400">{v.gstNumber || 'N/A'}</td>
                    <td className="px-6 py-5 text-slate-400">{v.city || 'N/A'}</td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusColors[v.status]}`}>
                        {v.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </PageWrapper>
  );
}