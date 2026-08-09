export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-50 px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-emerald-100">
        
        {/* Header Branding */}
        <div className="bg-emerald-800 text-white p-6 text-center">
          <h2 className="text-2xl font-bold tracking-wide">POLA</h2>
          <p className="text-emerald-200 text-sm mt-1">Enterprise Marketplace & Logistics</p>
        </div>

        {/* Dynamic Form Content */}
        {children}

      </div>
    </div>
  );
}