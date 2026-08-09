export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="w-full space-y-1">
      {label && <label className="block text-xs font-semibold text-gray-700">{label}</label>}
      <input
        className={`w-full px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition ${
          error ? 'border-red-500 bg-red-50' : 'border-gray-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}