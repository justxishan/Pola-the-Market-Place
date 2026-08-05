import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

import SupplyLogin from './pages/supply/SupplyLogin';
import SupplyRegister from './pages/supply/SupplyRegister';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerRegister from './pages/customer/CustomerRegister';
import AdminLogin from './pages/admin/AdminLogin';

// Farmer Portal Components
import FarmerLayout from './pages/supply/farmer/FarmerLayout';

function MainApp() {
  const { user, logout } = useContext(AuthContext);

  const mockUser = {
    firstName: 'Janaka',
    lastName: 'Perera',
    email: 'farmer@pola.lk',
    role: 'Farmer'
  };

  // Use real user if logged in, otherwise fallback to mock user
  const currentUser = user || mockUser;
  
  // FIX 1: Use currentUser instead of user to prevent null reference crashes
  const userRole = currentUser.role?.roleName || currentUser.role;

  if (userRole === 'Farmer') {
    // FIX 2 & 3: FarmerLayout natively manages its own tabs, state, and rendering. 
    // We just need to mount it and pass the logout handler.
    return <FarmerLayout onLogout={logout} />;
  }

  // Default fallback view for non-Farmer roles logged in at root
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-md space-y-4 border border-gray-200">
        <h1 className="text-2xl font-bold text-emerald-800">
          Welcome to Pola
        </h1>
        <div className="p-4 bg-emerald-50 rounded-lg text-emerald-900 border border-emerald-200">
          <p className="font-semibold">Logged in user details:</p>
          <ul className="text-sm mt-2 space-y-1">
            {/* FIX 4: Use currentUser instead of user to prevent crashing on logout */}
            <li><strong>Name:</strong> {currentUser.firstName} {currentUser.lastName}</li>
            <li><strong>Role:</strong> {userRole}</li>
            <li><strong>Email:</strong> {currentUser.email}</li>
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
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}