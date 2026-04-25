'use client';

import { useEffect, useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { shipmentsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/Spinner';
import Link from 'next/link';
import { Package, Users, Clock, CheckCircle, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const statusColors = {
  'Pending': 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  'Assigned': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  'In Transit': 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  'Delivered': 'bg-green-500/10 text-green-400 border border-green-500/20',
};

const getIconForStat = (label) => {
  if (label.includes('Shipments')) return <Package className="w-6 h-6" />;
  if (label.includes('Drivers')) return <Users className="w-6 h-6" />;
  if (label.includes('Deliveries')) return <Clock className="w-6 h-6" />;
  if (label.includes('Delivered Today')) return <CheckCircle className="w-6 h-6" />;
  return <Package className="w-6 h-6" />;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentShipments, setRecentShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, shipmentsData] = await Promise.all([
          shipmentsAPI.getStats(user?.token),
          shipmentsAPI.getAll(user?.token),
        ]);
        setStats(statsData);
        setRecentShipments(shipmentsData.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchData();
    }
  }, [user]);

  const statCards = stats ? [
    { label: 'Total Shipments', value: stats.totalShipments, color: 'text-blue-400', bg: 'bg-blue-500/20' },
    { label: 'Active Drivers', value: stats.activeDrivers, color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
    { label: 'Pending Deliveries', value: stats.pendingShipments, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
    { label: 'Delivered Today', value: stats.deliveredToday, color: 'text-green-400', bg: 'bg-green-500/20' },
  ] : [];

  return (
    <PageWrapper title="Command Center" allowedRoles={['admin', 'dispatcher', 'vendor', 'driver']}>
      {loading && <div className="flex justify-center py-20"><Spinner /></div>}

      {!loading && stats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((stat, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                key={index}
                className="glass-card rounded-2xl p-6 flex items-center justify-between"
              >
                <div>
                  <p className="text-slate-400 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-100">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                  {getIconForStat(stat.label)}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Recent Shipments */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-10 glass-card rounded-2xl p-6 md:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-200">
                Recent Transmissions
              </h3>
              <Link href="/shipments" className="text-blue-400 text-sm font-medium hover:text-blue-300 flex items-center gap-1 transition-colors">
                View Log <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {recentShipments.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No transmission logs detected.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-slate-400 uppercase text-xs border-b border-slate-700/50">
                    <tr>
                      <th className="pb-4 font-semibold">Identifier</th>
                      <th className="pb-4 font-semibold">Origin</th>
                      <th className="pb-4 font-semibold">Destination</th>
                      <th className="pb-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {recentShipments.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-800/30 transition-colors group">
                        <td className="py-4 font-semibold text-blue-400">
                          <Link href={`/shipments/${s.id}`} className="hover:text-blue-300 transition-colors">
                            SHP-{String(s.id).padStart(4, '0')}
                          </Link>
                        </td>
                        <td className="py-4 text-slate-300">{s.pickupAddress}</td>
                        <td className="py-4 text-slate-300">{s.dropAddress}</td>
                        <td className="py-4">
                          <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${statusColors[s.status]}`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </PageWrapper>
  );
}