import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 3 (product image upload,
// verification document upload). Mirrors backend Batch 4 (File Uploads).
//
// These are multipart/form-data requests, unlike every other api/*.js file
// in this project (which send plain JSON) — that's why they build FormData
// directly here instead of going through a generic JSON helper. The shared
// `API` axios instance is still used so the auth-token interceptor in
// axios.js still attaches automatically; only the Content-Type differs.
//
// CORRECTED against the actual backend Batch 4 implementation (routes/
// productRoutes.js, routes/farmerRoutes.js) — the original draft of this
// file assumed a shape the backend didn't end up using:
//   - product images live under /products/:id/images (productRoutes.js,
//     already Farmer-gated per-route), NOT /farmers/products/:id/images.
//   - the multer field is uploadProductImage.single('image') — ONE file
//     per request, not an 'images' array — so a multi-file picker has to
//     make one request per file.
//   - deleting an image is DELETE /products/:id/images with a JSON body
//     { imageUrl }, matched against deleteImageSchema — there's no
//     per-image :imageId, since Product.images is just an array of URL
//     strings with no sub-document _id.

// Uploads a single product image. `file` is one File object.
export const uploadProductImage = async (productId, file) => {
  const formData = new FormData();
  formData.append('image', file);

  const { data } = await API.post(`/products/${productId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.product;
};

// Convenience wrapper for a multi-file picker: the backend only accepts one
// file per request, so this just sequences uploadProductImage calls and
// returns the product state after the last one lands. Sequential (not
// Promise.all) so a mid-batch failure doesn't leave concurrent requests
// racing to $push onto the same images array.
export const uploadProductImages = async (productId, files) => {
  let product;
  for (const file of Array.from(files)) {
    product = await uploadProductImage(productId, file);
  }
  return product;
};

// `imageUrl` is one of the strings in the product's `images` array (e.g.
// as returned by uploadProductImage) — there's no separate image id.
export const deleteProductImage = async (productId, imageUrl) => {
  const { data } = await API.delete(`/products/${productId}/images`, {
    data: { imageUrl },
  });
  return data.product;
};

// `images` must be an exact permutation of the product's current images —
// the backend 400s on anything that adds, drops, or substitutes a URL.
export const reorderProductImages = async (productId, images) => {
  const { data } = await API.put(`/products/${productId}/images/reorder`, { images });
  return data.product;
};

// Verification documents. Farmer.verificationDocuments (models/Farmer.js)
// is just an array of URL strings — there's no docType field on the model
// and no validator reads one, so a docType param would be silently dropped
// by the backend. Left out here rather than kept as a no-op parameter that
// looks like it does something.
export const uploadVerificationDocument = async (file) => {
  const formData = new FormData();
  formData.append('document', file);

  const { data } = await API.post('/farmers/me/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.farmer; // updated Farmer doc, including the full verificationDocuments array
};

// `documentUrl` is one of the strings in Farmer.verificationDocuments.
export const deleteVerificationDocument = async (documentUrl) => {
  const { data } = await API.delete('/farmers/me/documents', {
    data: { documentUrl },
  });
  return data.farmer;
};
