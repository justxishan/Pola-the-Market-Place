import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const API = axios.create({
  baseURL: API_BASE_URL
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('pola_token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;

// Batch 3 (Frontend Wiring Plan) — uploaded product images / verification
// documents come back from the backend as server-relative paths like
// '/uploads/products/169...-abc.jpg' (see backend/middlewares/upload.js's
// PRODUCT_IMAGE_URL_PREFIX / DOCUMENT_URL_PREFIX), not full URLs. Those
// paths are served by the backend itself, not under /api, so they can't
// just be handed to <img src> as-is or joined onto API_BASE_URL — this
// strips the trailing '/api' to get the plain server origin and joins the
// asset path onto that instead. Centralized here so there's exactly one
// place to change if the backend origin ever moves (e.g. behind a CDN).
export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const resolveAssetUrl = (assetPath) => {
  if (!assetPath) return null;
  if (/^https?:\/\//i.test(assetPath)) return assetPath; // already absolute
  return `${SERVER_ORIGIN}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
};
