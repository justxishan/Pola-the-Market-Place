const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Batch 4 — File uploads (product images + verification documents).
//
// Local disk storage to start, per the batch plan: swap this file's guts
// for an S3/Cloudinary SDK call later without changing the API shape —
// every consumer (productService, farmerService, the controllers) only
// ever deals with a URL string, never a filesystem path.
//
// UPLOAD_ROOT is overridable via env var so tests can point uploads at a
// throwaway temp directory instead of polluting the real backend/uploads/
// folder (see tests/upload.middleware.test.js).
const UPLOAD_ROOT = process.env.UPLOAD_ROOT
  ? path.resolve(process.env.UPLOAD_ROOT)
  : path.join(__dirname, '..', 'uploads');

const PRODUCT_IMAGE_DIR = path.join(UPLOAD_ROOT, 'products');
const DOCUMENT_DIR = path.join(UPLOAD_ROOT, 'documents');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};
ensureDir(PRODUCT_IMAGE_DIR);
ensureDir(DOCUMENT_DIR);

const ALLOWED_IMAGE_MIMETYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const ALLOWED_DOCUMENT_MIMETYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const makeStorage = (destDir) => multer.diskStorage({
  destination: (req, file, cb) => cb(null, destDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${ext}`);
  }
});

// Rejects before the file ever reaches storage — multer checks fileFilter
// per-chunk, ahead of writing to disk, so an unsupported mimetype never
// gets a file handle opened for it.
const fileFilterFactory = (allowedMimetypes) => (req, file, cb) => {
  if (!allowedMimetypes.includes(file.mimetype)) {
    return cb(new Error(`Unsupported file type '${file.mimetype}'. Allowed: ${allowedMimetypes.join(', ')}`));
  }
  cb(null, true);
};

const productImageUpload = multer({
  storage: makeStorage(PRODUCT_IMAGE_DIR),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  fileFilter: fileFilterFactory(ALLOWED_IMAGE_MIMETYPES)
});

const verificationDocumentUpload = multer({
  storage: makeStorage(DOCUMENT_DIR),
  limits: { fileSize: MAX_DOCUMENT_SIZE_BYTES },
  fileFilter: fileFilterFactory(ALLOWED_DOCUMENT_MIMETYPES)
});

// This app has no global Express error-handling middleware (see
// server.js), so an unwrapped multer error would fall through to
// Express's default handler and come back as an unstyled HTML 500/400
// instead of the { message } JSON shape every other endpoint uses. This
// wrapper normalizes that — mimetype/size rejections become a plain
// 400 JSON response, same as a validateRequest failure.
const wrapUpload = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (err) {
      const isSizeError = err.code === 'LIMIT_FILE_SIZE';
      return res.status(400).json({
        message: isSizeError ? 'File is too large' : err.message
      });
    }
    next();
  });
};

// Exposed with the same `.single(fieldName)` shape multer's own upload
// instances have, so routes call these exactly like a raw multer instance.
exports.uploadProductImage = { single: (field) => wrapUpload(productImageUpload.single(field)) };
exports.uploadVerificationDocument = { single: (field) => wrapUpload(verificationDocumentUpload.single(field)) };

exports.PRODUCT_IMAGE_URL_PREFIX = '/uploads/products';
exports.DOCUMENT_URL_PREFIX = '/uploads/documents';
exports.UPLOAD_ROOT = UPLOAD_ROOT;

// Best-effort local-disk cleanup for a stored file's URL — used after a
// $pull removes it from Product.images / Farmer.verificationDocuments, and
// after a failed downstream write leaves an orphaned upload behind. Silent
// no-op for anything that isn't one of our own /uploads/... URLs (e.g. an
// external image URL a farmer typed directly into createProduct's `images`
// field), and guards against path traversal before touching the filesystem.
exports.deleteUploadedFile = (fileUrl) => {
  if (!fileUrl) return;
  const marker = '/uploads/';
  const idx = fileUrl.indexOf(marker);
  if (idx === -1) return;

  const relativePath = fileUrl.slice(idx + marker.length);
  const filePath = path.join(UPLOAD_ROOT, relativePath);
  if (!filePath.startsWith(UPLOAD_ROOT)) return;

  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Failed to delete uploaded file:', err.message);
    }
  });
};
