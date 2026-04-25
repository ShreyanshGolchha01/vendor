'use client';

import { useParams } from 'next/navigation';
import PageWrapper from '@/components/PageWrapper';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { shipmentsAPI, driversAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/Spinner';
import { motion } from 'framer-motion';
import { Truck, MapPin, Package, Phone, Weight, Clock, ShieldCheck, ChevronLeft, CalendarClock } from 'lucide-react';

const statusColors = {
  'Pending': 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  'Assigned': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  'In Transit': 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  'Delivered': 'bg-green-500/10 text-green-400 border border-green-500/20',
};

export default function ShipmentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [shipment, setShipment] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  
  const canAssignDriver = ['admin', 'dispatcher'].includes(user?.role) && shipment?.status === 'Pending';
  const canMarkInTransit = ['admin', 'dispatcher', 'driver'].includes(user?.role) && shipment?.status === 'Assigned';
  const canMarkDelivered = ['admin', 'dispatcher', 'driver'].includes(user?.role) && shipment?.status === 'In Transit';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const shipmentData = await shipmentsAPI.getById(id, user?.token);
        setShipment(shipmentData);

        if (['admin', 'dispatcher'].includes(user?.role) && shipmentData.status === 'Pending') {
          const driversData = await driversAPI.getAll(user?.token);
          setDrivers(driversData);
        }
      } catch (err) {
        setError(err.message || 'Failed to load details');
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchData();
    }
  }, [id, user]);

  const handleAssignDriver = async () => {
    if (!selectedDriver) return;
    setUpdating(true);
    try {
      const updated = await shipmentsAPI.updateStatus(
        id,
        'Assigned',
        user?.token,
        parseInt(selectedDriver)
      );
      setShipment(updated.shipment);
      setSelectedDriver('');
    } catch (err) {
      setError(err.message || 'Failed to assign driver');
    } finally {
      setUpdating(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      const updated = await shipmentsAPI.updateStatus(id, newStatus, user?.token);
      setShipment(updated.shipment);
    } catch (err) {
      setError(err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <PageWrapper allowedRoles={['admin', 'dispatcher', 'vendor', 'driver']}>
      <div className="mb-6">
        <Link href="/shipments" className="text-slate-400 text-sm hover:text-white transition flex items-center gap-1 group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Retract to manifest
        </Link>
      </div>

      {loading && <div className="flex justify-center py-20"><Spinner /></div>}

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6">
          {error}
        </motion.div>
      )}

      {!loading && shipment && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col xl:flex-row gap-6 relative"
        >
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

          {/* Primary Details Pane */}
          <div className="flex-1 glass-card rounded-3xl p-8 z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-slate-700/50 pb-6">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-slate-800/80 rounded-2xl shadow-inner border border-slate-700/50">
                  <Package className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-100">
                    SHP-{String(shipment.id).padStart(4, '0')}
                  </h3>
                  <p className="text-sm text-slate-400">Unique Transmission Identifier</p>
                </div>
              </div>
              <span className={`px-4 py-2 rounded-xl text-sm font-semibold tracking-wide flex items-center justify-center min-w-[120px] ${statusColors[shipment.status]}`}>
                {shipment.status.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex gap-4">
                <MapPin className="w-6 h-6 text-slate-500 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Origin Point</p>
                  <p className="text-slate-200 font-medium leading-relaxed">{shipment.pickupAddress}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <MapPin className="w-6 h-6 text-indigo-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Destination</p>
                  <p className="text-slate-200 font-medium leading-relaxed">{shipment.dropAddress}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <BoxIcon />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Cargo Description</p>
                  <p className="text-slate-200 font-medium leading-relaxed">{shipment.itemDescription || 'Standard Payload'}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Weight className="w-6 h-6 text-slate-500 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Registered Mass</p>
                  <p className="text-slate-200 font-medium text-lg">{shipment.weightKg} <span className="text-sm text-slate-500">kg</span></p>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="w-6 h-6 text-slate-500 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Receiver Comms</p>
                  <p className="text-slate-200 font-medium">{shipment.contactPhone || 'Unlisted'}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <CalendarClock className="w-6 h-6 text-slate-500 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Timestamp</p>
                  <p className="text-slate-200 font-medium">
                    {new Date(shipment.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Control Pane */}
          <div className="w-full xl:w-96 flex flex-col gap-6 z-10">
            {/* Metadata Card */}
            <div className="glass-card rounded-3xl p-6">
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">Assigned Entities</h4>
              <div className="flex flex-col gap-4">
                {shipment.vendor && (
                  <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex flex-col gap-1">
                    <p className="text-xs text-slate-500 flex items-center gap-2"><ShieldCheck className="w-3 h-3"/> Vendor Account</p>
                    <p className="text-slate-200 font-semibold">{shipment.vendor.companyName}</p>
                  </div>
                )}
                <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex flex-col gap-1">
                  <p className="text-xs text-slate-500 flex items-center gap-2"><Truck className="w-3 h-3"/> Operative Driver</p>
                  {shipment.driver ? (
                    <p className="text-slate-200 font-semibold">
                      DRV-{String(shipment.driver.id).padStart(4, '0')} <span className="text-slate-500 text-xs ml-2">[{shipment.driver.licenseNumber}]</span>
                    </p>
                  ) : (
                    <p className="text-yellow-500/80 text-sm italic">Unassigned</p>
                  )}
                </div>
              </div>
            </div>

            {/* Action Controllers */}
            {canAssignDriver && (
              <div className="glass-card rounded-3xl p-6 border-blue-500/30">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">Operator Assignment</h4>
                <div className="flex flex-col gap-3">
                  <div className="relative">
                     <select
                        value={selectedDriver}
                        onChange={(e) => setSelectedDriver(e.target.value)}
                        className="w-full glass-input rounded-xl px-4 py-3 appearance-none cursor-pointer"
                      >
                        <option value="" className="text-slate-500 bg-slate-900">Select Operative...</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id} className="bg-slate-900">
                            DRV-{String(d.id).padStart(4, '0')} — {d.licenseNumber}
                          </option>
                        ))}
                      </select>
                  </div>
                  <button
                    onClick={handleAssignDriver}
                    disabled={updating || !selectedDriver}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50 transition shadow-[0_0_15px_rgba(37,99,235,0.2)]"
                  >
                    {updating ? 'Processing...' : 'Confirm Assignment'}
                  </button>
                </div>
              </div>
            )}

            {(canMarkInTransit || canMarkDelivered) && (
              <div className="glass-card rounded-3xl p-6">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">Status Override</h4>
                <div className="flex flex-col gap-3">
                  {canMarkInTransit && (
                    <button
                      onClick={() => handleStatusUpdate('In Transit')}
                      disabled={updating}
                      className="w-full bg-purple-600/80 hover:bg-purple-500 text-white px-6 py-3.5 rounded-xl font-semibold disabled:opacity-50 transition border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                    >
                      Initiate Transit
                    </button>
                  )}
                  {canMarkDelivered && (
                    <button
                      onClick={() => handleStatusUpdate('Delivered')}
                      disabled={updating}
                      className="w-full bg-green-600/80 hover:bg-green-500 text-white px-6 py-3.5 rounded-xl font-semibold disabled:opacity-50 transition border border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                    >
                      Verify Delivery
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </PageWrapper>
  );
}

function BoxIcon() {
  return <Package className="w-6 h-6 text-slate-500 shrink-0" />;
}