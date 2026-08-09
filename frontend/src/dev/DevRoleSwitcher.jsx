// frontend/src/dev/DevRoleSwitcher.jsx
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { mockFarmer, mockCustomer, mockAdmin, mockDeliveryPartner } from './mockusers';

export default function DevRoleSwitcher() {
  const { user, loginState, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const loginAs = (mockUser) => {
    loginState(mockUser, `mock-token-${mockUser.role.toLowerCase()}`);
    navigate('/');   // ← add this
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white border border-gray-300 shadow-lg rounded-xl p-3 space-y-2 text-xs">
      <p className="font-semibold text-gray-700">Dev Mock Login</p>
      <div className="flex gap-2">
        <button onClick={() => loginAs(mockFarmer)} className="px-2 py-1 rounded bg-emerald-600 text-white">
          Farmer
        </button>
        <button onClick={() => loginAs(mockCustomer)} className="px-2 py-1 rounded bg-blue-600 text-white">
          Customer
        </button>
        <button onClick={() => loginAs(mockAdmin)} className="px-2 py-1 rounded bg-red-600 text-white">
          Admin
        </button>
        <button onClick={handleLogout} className="px-2 py-1 rounded bg-gray-200 text-gray-700">
          Logout
        </button>
        <button onClick={() => loginAs(mockDeliveryPartner)} className="px-2 py-1 rounded bg-orange-600 text-white">
          Delivery
        </button>
      </div>
      {user && (
        <p className="text-gray-500">
          Logged in as: {user.firstName} ({user.role})
        </p>
      )}
    </div>
  );
}