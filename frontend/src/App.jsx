import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

import SupplyLogin from './pages/supply/SupplyLogin';
import SupplyRegister from './pages/supply/SupplyRegister';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerRegister from './pages/customer/CustomerRegister';
import ForgotPassword from './pages/customer/ForgotPassword';
import ResetPassword from './pages/customer/ResetPassword';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import DeliveryLayout from './pages/delivery/DeliveryLayout';

// Farmer Portal
import FarmerLayout from './pages/supply/farmer/FarmerLayout';
// Customer Portal
import BuyerLayout from './pages/customer/BuyerLayout';

// Dev-only mock role switcher
import DevRoleSwitcher from './dev/DevRoleSwitcher';

function MainApp() {
  const { user, logout } = useContext(AuthContext);

  // No fallback mock anymore — if nobody's "logged in", show the landing/chooser
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white p-6 rounded-xl shadow-md space-y-4 border border-gray-200 text-center">
          <h1 className="text-2xl font-bold text-emerald-800">Welcome to Pola</h1>
          <p className="text-sm text-gray-600">
            Not logged in yet. Use the dev switcher (bottom-right) to preview a portal with mock data,
            or log in via the real forms.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <a href="/customer/login" className="text-sm text-blue-600 hover:underline">Customer Login</a>
            <a href="/supply/login" className="text-sm text-emerald-600 hover:underline">Farmer / Delivery Login</a>
            <a href="/admin/login" className="text-sm text-gray-600 hover:underline">Admin Login</a>
          </div>
        </div>
      </div>
    );
  }

  const userRole = user.role?.roleName || user.role;

  if (userRole === 'Farmer') {
    return <FarmerLayout onLogout={logout} />;
  }

  if (userRole === 'Customer') {
    return <BuyerLayout onLogout={logout} />;
  }

  if (userRole === 'Admin') {
  return <AdminLayout onLogout={logout} />;
}
if (userRole === 'DeliveryPartner') {
  return <DeliveryLayout onLogout={logout} />;
}

  // Fallback for roles without a dedicated layout yet (DeliveryPartner, Admin, etc.)
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-md space-y-4 border border-gray-200">
        <h1 className="text-2xl font-bold text-emerald-800">Welcome to Pola</h1>
        <div className="p-4 bg-emerald-50 rounded-lg text-emerald-900 border border-emerald-200">
          <p className="font-semibold">Logged in user details:</p>
          <ul className="text-sm mt-2 space-y-1">
            <li><strong>Name:</strong> {user.firstName} {user.lastName}</li>
            <li><strong>Role:</strong> {userRole}</li>
            <li><strong>Email:</strong> {user.email}</li>
          </ul>
        </div>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<MainApp />} />
          <Route path="/supply/login" element={<SupplyLogin />} />
          <Route path="/supply/register" element={<SupplyRegister />} />
          <Route path="/customer/login" element={<CustomerLogin />} />
          <Route path="/customer/register" element={<CustomerRegister />} />
          <Route path="/customer/forgot-password" element={<ForgotPassword />} />
          <Route path="/customer/reset-password" element={<ResetPassword />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
        {import.meta.env.DEV && <DevRoleSwitcher />}
      </Router>
    </AuthProvider>
  );
}
