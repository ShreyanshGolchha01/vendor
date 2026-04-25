'use client';

import { useEffect, useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/Spinner';
import { invoicesAPI } from '@/lib/api';
import { motion } from 'framer-motion';
import { Receipt } from 'lucide-react';

const statusColors = {
  'draft': 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  'sent': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  'paid': 'bg-green-500/10 text-green-400 border border-green-500/20',
};

export default function InvoicesPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvoices = async () => {
      if (!user?.token) {
        setError('Connection lost. Re-authenticate to access ledgers.');
        setLoading(false);
        return;
      }

      try {
        const data = await invoicesAPI.getAll(user.token);
        setInvoices(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Failed to load ledgers');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchInvoices();
    }
  }, [user]);

  return (
    <PageWrapper allowedRoles={['admin', 'dispatcher', 'vendor', 'driver']}>
      <div className="mb-8">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
          Financial Ledgers (Invoices)
        </h2>
      </div>

      {loading && <div className="flex justify-center py-20"><Spinner /></div>}

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6">
          {error}
        </motion.div>
      )}

      {!loading && !error && invoices.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-12 text-center flex flex-col items-center">
          <div className="p-4 bg-slate-800/50 rounded-full mb-4">
            <Receipt className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Ledgers Available</h3>
          <p className="text-slate-500 max-w-md">Financial records will be generated upon successful delivery transmissions.</p>
        </motion.div>
      )}

      {!loading && invoices.length > 0 && (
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
                  <th className="px-6 py-5 font-semibold">Ledger ID</th>
                  <th className="px-6 py-5 font-semibold">Transmission ID</th>
                  <th className="px-6 py-5 font-semibold">Vendor ID</th>
                  <th className="px-6 py-5 font-semibold">Total (₹)</th>
                  <th className="px-6 py-5 font-semibold">Generated On</th>
                  <th className="px-6 py-5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-5 font-semibold text-cyan-400">
                      INV-{String(inv.id).padStart(4, '0')}
                    </td>
                    <td className="px-6 py-5 text-slate-300">
                      SHP-{String(inv.shipmentId).padStart(4, '0')}
                    </td>
                    <td className="px-6 py-5 text-slate-300">
                      VND-{String(inv.vendorId).padStart(4, '0')}
                    </td>
                    <td className="px-6 py-5 text-indigo-300 font-semibold text-lg">
                      ₹{inv.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-5 text-slate-500">
                      {new Date(inv.generatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-5">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusColors[inv.status]}`}>
                        {inv.status.toUpperCase()}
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