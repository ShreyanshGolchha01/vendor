'use client';

import { useEffect, useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import Link from 'next/link';
import { shipmentsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/Spinner';
import { motion } from 'framer-motion';
import { Plus, Package } from 'lucide-react';

const statusColors = {
  'Pending': 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  'Assigned': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  'In Transit': 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  'Delivered': 'bg-green-500/10 text-green-400 border border-green-500/20',
};

export default function ShipmentsPage() {
  const { user } = useAuth();
  const canCreateShipment = ['admin', 'dispatcher', 'vendor'].includes(user?.role);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const data = await shipmentsAPI.getAll(user?.token);
        setShipments(data);
      } catch (err) {
        setError('Failed to load shipments');
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchShipments();
    }
  }, [user]);

  return (
    <PageWrapper allowedRoles={['admin', 'dispatcher', 'vendor', 'driver']}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
          Transmission Logs
        </h2>
        {canCreateShipment && (
          <Link href="/shipments/new">
            <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)]">
              <Plus className="w-5 h-5" /> New Transmission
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

      {!loading && !error && shipments.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-12 text-center flex flex-col items-center">
          <div className="p-4 bg-slate-800/50 rounded-full mb-4">
            <Package className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Transmissions Found</h3>
          <p className="text-slate-500 max-w-md">The manifest is empty. Initiate a new transmission to begin tracking logistics operations.</p>
        </motion.div>
      )}

      {!loading && shipments.length > 0 && (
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
                  <th className="px-6 py-5 font-semibold">Identifier</th>
                  <th className="px-6 py-5 font-semibold">Origin</th>
                  <th className="px-6 py-5 font-semibold">Destination</th>
                  <th className="px-6 py-5 font-semibold">Mass (kg)</th>
                  <th className="px-6 py-5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-5 font-semibold text-blue-400">
                      <Link href={`/shipments/${s.id}`} className="hover:text-blue-300 transition-colors">
                        SHP-{String(s.id).padStart(4, '0')}
                      </Link>
                    </td>
                    <td className="px-6 py-5 text-slate-300">{s.pickupAddress}</td>
                    <td className="px-6 py-5 text-slate-300">{s.dropAddress}</td>
                    <td className="px-6 py-5 text-slate-400">{s.weightKg}</td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusColors[s.status]}`}>
                        {s.status}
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