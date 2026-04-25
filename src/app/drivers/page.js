'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import { driversAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/Spinner';
import { motion } from 'framer-motion';
import { Plus, Contact, IdCard, Activity, Mail, Phone, Package, Calendar, MapPin, User } from 'lucide-react';

const statusConfig = {
  'Available': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
  'On Trip': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', dot: 'bg-blue-400' },
  'Offline': { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', dot: 'bg-red-400' },
};

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function DriversPage() {
  const { user } = useAuth();
  const canCreateDriver = user?.role === 'admin';
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const data = await driversAPI.getAll(user?.token);
        setDrivers(data);
      } catch (err) {
        setError('Failed to load drivers');
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchDrivers();
    }
  }, [user]);

  return (
    <PageWrapper allowedRoles={['admin', 'dispatcher']}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            Drivers Registry
          </h2>
          <p className="text-slate-500 text-sm mt-1">{drivers.length} personnel enlisted</p>
        </div>
        {canCreateDriver && (
          <Link href="/drivers/new">
            <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)]">
              <Plus className="w-5 h-5" /> Enlist Driver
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

      {!loading && !error && drivers.length === 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-12 text-center flex flex-col items-center">
          <div className="p-4 bg-slate-800/50 rounded-full mb-4">
            <Contact className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No Active Personnel</h3>
          <p className="text-slate-500 max-w-md">Enlist drivers to the network to start logistical tracking.</p>
        </motion.div>
      )}

      {!loading && drivers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {drivers.map((driver, index) => {
            const status = statusConfig[driver.status] || statusConfig['Offline'];
            const driverName = driver.user?.name || `Driver #${driver.id}`;
            const shipmentCount = driver._count?.shipments ?? 0;

            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                key={driver.id}
                className="glass-card rounded-2xl p-0 relative overflow-hidden group"
              >
                {/* Top gradient accent bar */}
                <div className={`h-1 w-full ${driver.isAvailable ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-slate-600 to-slate-700'}`} />

                <div className="p-6">
                  {/* Header: Avatar + ID + Status */}
                  <div className="flex items-start justify-between mb-5">
                    <div className="flex items-center gap-4">
                      {/* Avatar with initials */}
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/20">
                        {getInitials(driverName)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-100 leading-tight">{driverName}</h3>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">DRV-{String(driver.id).padStart(4, '0')}</p>
                      </div>
                    </div>
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${status.bg} ${status.text} border ${status.border}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
                      {driver.status}
                    </span>
                  </div>

                  {/* Contact Details */}
                  <div className="space-y-2.5 mb-5">
                    {driver.user?.email && (
                      <div className="flex items-center gap-3 text-sm">
                        <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="text-slate-300 truncate">{driver.user.email}</span>
                      </div>
                    )}
                    {driver.user?.phone && (
                      <div className="flex items-center gap-3 text-sm">
                        <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="text-slate-300">{driver.user.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-sm">
                      <IdCard className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="text-slate-300">{driver.licenseNumber || 'License Pending'}</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-slate-700/50 pt-4">
                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-2.5 rounded-xl bg-slate-800/40">
                        <div className="flex justify-center mb-1">
                          <Package className="w-4 h-4 text-blue-400" />
                        </div>
                        <p className="text-lg font-bold text-slate-100">{shipmentCount}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Trips</p>
                      </div>
                      <div className="text-center p-2.5 rounded-xl bg-slate-800/40">
                        <div className="flex justify-center mb-1">
                          <Activity className={`w-4 h-4 ${driver.isAvailable ? 'text-emerald-400' : 'text-slate-500'}`} />
                        </div>
                        <p className={`text-lg font-bold ${driver.isAvailable ? 'text-emerald-400' : 'text-slate-500'}`}>
                          {driver.isAvailable ? 'ON' : 'OFF'}
                        </p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Duty</p>
                      </div>
                      <div className="text-center p-2.5 rounded-xl bg-slate-800/40">
                        <div className="flex justify-center mb-1">
                          <MapPin className={`w-4 h-4 ${driver.currentLat ? 'text-cyan-400' : 'text-slate-600'}`} />
                        </div>
                        <p className={`text-lg font-bold ${driver.currentLat ? 'text-cyan-400' : 'text-slate-600'}`}>
                          {driver.currentLat ? 'LIVE' : '—'}
                        </p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">GPS</p>
                      </div>
                    </div>
                  </div>

                  {/* Footer: Join date */}
                  <div className="flex items-center gap-2 mt-4 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Enlisted {formatDate(driver.createdAt)}</span>
                  </div>
                </div>

                {/* Hover glow effect */}
                <div className="absolute -top-16 -right-16 w-40 h-40 bg-indigo-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </motion.div>
            );
          })}
        </div>
      )}
    </PageWrapper>
  );
}