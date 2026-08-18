import React, { useState, useEffect, useCallback } from 'react';
import { Zap, Power, Loader2 } from 'lucide-react';
import { getMyProfile, updateAvailability } from '../../../api/delivery';

// Batch 3. `availabilityStatus` can also be 'On_Delivery' (system-set while
// a partner holds an active assignment) — this toggle deliberately only
// ever shows/targets Available<->Offline, matching what the backend's
// availabilityUpdateSchema accepts. While On_Delivery, the toggle is shown
// disabled with an explanatory note rather than silently doing nothing on
// click, since a partner mid-delivery shouldn't be able to flip themselves
// Offline and vanish from their own active assignment's context.
export default function AvailabilityToggleWidget() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const profile = await getMyProfile();
      setStatus(profile.availabilityStatus);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load availability');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async () => {
    if (status === 'On_Delivery' || saving) return;
    const next = status === 'Available' ? 'Offline' : 'Available';
    setSaving(true);
    setError(null);
    try {
      const partner = await updateAvailability(next);
      setStatus(partner.availabilityStatus);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-center h-40 text-slate-400 gap-2">
        <Loader2 size={16} className="animate-spin" /> Loading...
      </div>
    );
  }

  const available = status === 'Available';
  const onDelivery = status === 'On_Delivery';

  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-800">Availability Status</h3>
          <p className="text-xs text-slate-500">Controls whether you receive new delivery requests</p>
        </div>
        <span className={`p-2 rounded-xl ${available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
          {available ? <Zap size={18} /> : <Power size={18} />}
        </span>
      </div>

      {error && <p className="text-[11px] text-rose-600 font-semibold">{error}</p>}

      <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50">
        <div>
          <p className={`text-sm font-bold ${onDelivery ? 'text-blue-700' : available ? 'text-emerald-700' : 'text-slate-500'}`}>
            {onDelivery ? "You're On a Delivery" : available ? "You're Online" : "You're Offline"}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {onDelivery
              ? 'Finish your current assignment to change this'
              : available ? 'Ready to receive delivery requests' : 'New requests are paused'}
          </p>
        </div>

        <button
          onClick={handleToggle}
          disabled={onDelivery || saving}
          className={`relative w-14 h-7 rounded-full transition-colors duration-200 ${
            onDelivery ? 'bg-blue-300 cursor-not-allowed' : available ? 'bg-emerald-500' : 'bg-slate-300'
          } ${saving ? 'opacity-60' : ''}`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
              available || onDelivery ? 'translate-x-7' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
