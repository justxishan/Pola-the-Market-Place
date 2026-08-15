import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function useAuthForm(initialState, endpoint) {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginState } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    if (name.includes('.')) {
      const keys = name.split('.');
      setFormData((prev) => {
        if (keys.length === 2) {
          return { ...prev, [keys[0]]: { ...prev[keys[0]], [keys[1]]: val } };
        }
        if (keys.length === 3) {
          return {
            ...prev,
            [keys[0]]: {
              ...prev[keys[0]],
              [keys[1]]: { ...prev[keys[0]][keys[1]], [keys[2]]: val }
            }
          };
        }
        return prev;
      });
    } else {
      setFormData((prev) => ({ ...prev, [name]: val }));
    }
  };

  const handleSubmit = async (e, payloadOverride = null, roleValidator = null) => {
    if (e) e.preventDefault();
    setError('');
    
    const payload = payloadOverride || formData;

    if (payload.password && payload.confirmPassword && payload.password !== payload.confirmPassword) {
      setError('• Passwords do not match.');
      return null;
    }

    setLoading(true);

    try {
      const res = await API.post(endpoint, payload);
      const userRole = res.data.user.role;

      if (roleValidator) {
        const validationError = roleValidator(userRole);
        if (validationError) {
          setError(`• ${validationError}`);
          setLoading(false);
          return null;
        }
      }

      loginState(res.data.user, res.data.token);
      // BUG FIX: setLoading(false) was missing on this path — it was only
      // ever reset inside the catch block below, so after a *successful*
      // login/register the submit button stayed disabled/showing
      // "loading…" forever. navigate('/') usually unmounts the form right
      // after, which masked this in normal use, but it's one render away
      // from a stuck button (e.g. if navigation is ever deferred, or a
      // future caller reuses this hook without an immediate redirect).
      setLoading(false);
      navigate('/');
      return res.data.user;
    } catch (err) {
      // IMPROVED ERROR HANDLING
      let errorMsg = '• Authentication failed. Please try again.';
      
      if (err.response?.data?.errors) {
        // Catches Zod validation array and formats as bullet points
        errorMsg = err.response.data.errors.map(e => `• ${e.message}`).join('\n');
      } else if (err.response?.data?.message) {
        // Catches single backend errors (e.g., "User already exists")
        errorMsg = `• ${err.response.data.message}`;
      } else if (err.message) {
        // Catches network/CORS errors
        errorMsg = `• ${err.message}`;
      }
      
      setError(errorMsg);
      setLoading(false);
      return null;
    }
  };

  return { formData, setFormData, handleChange, handleSubmit, error, setError, loading };
}
