import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

import SupplyLogin from './pages/supply/SupplyLogin';
import SupplyRegister from './pages/supply/SupplyRegister';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerRegister from './pages/customer/CustomerRegister';
import AdminLogin from './pages/admin/AdminLogin';

function Home() {
  const { user, logout } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/customer/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-md space-y-4">
        <h1 className="text-2xl font-bold text-emerald-800">
          Welcome to Pola
        </h1>
        <div className="p-4 bg-emerald-50 rounded-lg text-emerald-900 border border-emerald-200">
          <p className="font-semibold">Logged in user details:</p>
          <ul className="text-sm mt-2 space-y-1">
            <li><strong>Name:</strong> {user.firstName} {user.lastName}</li>
            <li><strong>Role:</strong> {user.role?.roleName || user.role}</li>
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
          <Route path="/" element={<Home />} />
          <Route path="/supply/login" element={<SupplyLogin />} />
          <Route path="/supply/register" element={<SupplyRegister />} />
          <Route path="/customer/login" element={<CustomerLogin />} />
          <Route path="/customer/register" element={<CustomerRegister />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}