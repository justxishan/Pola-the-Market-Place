import React from 'react';
import { Star } from 'lucide-react';

export default function VehicleDetailsForm({ profile, onChange }) {
  return (
    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800">Vehicle & License</h3>
          <p className="text-xs text-slate-500">Used for delivery assignment matching and compliance checks.</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-100">
          <Star size={13} className="text-amber-500 fill-amber-500" />
          <span className="text-xs font-bold text-amber-700">{profile.averageRating} rating</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Vehicle Type</label>
          <select
            value={profile.vehicleType}
            onChange={(e) => onChange('vehicleType', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="Motorbike">Motorbike</option>
            <option value="Three-Wheeler">Three-Wheeler</option>
            <option value="Van">Van</option>
            <option value="Truck">Truck</option>
          </select>
        </div>
        <Field label="Vehicle Number" value={profile.vehicleNumber} onChange={(v) => onChange('vehicleNumber', v)} />
        <Field label="License Number" value={profile.licenseNumber} onChange={(v) => onChange('licenseNumber', v)} />
        <Field label="License Expiry" type="date" value={profile.licenseExpiry} onChange={(v) => onChange('licenseExpiry', v)} />
        <Field label="Insurance Details" value={profile.insuranceDetails} onChange={(v) => onChange('insuranceDetails', v)} className="md:col-span-2" />
        <Field label="Years of Driving Experience" type="number" value={profile.yearsOfDrivingExperience} onChange={(v) => onChange('yearsOfDrivingExperience', v)} />
        <Field label="Emergency Contact" value={profile.emergencyContact} onChange={(v) => onChange('emergencyContact', v)} />
        <Field
          label="Delivery Zones (comma-separated)"
          value={profile.deliveryZones.join(', ')}
          onChange={(v) => onChange('deliveryZones', v.split(',').map(s => s.trim()).filter(Boolean))}
          className="md:col-span-2"
        />
        <Field label="Preferred Working Hours" value={profile.preferredWorkingHours} onChange={(v) => onChange('preferredWorkingHours', v)} />

        <div>
          <label className="font-bold text-slate-700 block mb-1">Availability Status</label>
          <select
            value={profile.availabilityStatus}
            onChange={(e) => onChange('availabilityStatus', e.target.value)}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="Available">Available</option>
            <option value="On_Delivery">On Delivery</option>
            <option value="Offline">Offline</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', className = '' }) {
  return (
    <div className={className}>
      <label className="font-bold text-slate-700 block mb-1">{label}</label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
      />
    </div>
  );
}