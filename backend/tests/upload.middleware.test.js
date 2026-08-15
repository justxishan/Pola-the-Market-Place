// Batch 4 — File uploads (product images + verification documents).
// Covers item 5 of the batch plan: rejects oversized/wrong-mimetype files
// before they touch storage.
//
// This runs the multer middleware inside a small standalone Express
// harness rather than the real server.js — server.js calls connectDB()
// and app.listen() the moment it's required, and isn't structured for
// import-and-mount testing (no separate app.js export). Building a
// two-route harness here is a cheap, self-contained way to exercise the
// actual multer config (mimetype allowlist + size limits) over real HTTP,
// which is the only way to observe multer's own rejection behavior — the
// service-level tests in productService.fileUploads.test.js only ever see
// an already-accepted URL string.
//
// UPLOAD_ROOT is pointed at a throwaway temp directory (set before
// middlewares/upload.js is first required, since it reads the env var at
// module load) so this never touches the real backend/uploads/ folder.
const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');
const request = require('supertest');

const TEST_UPLOAD_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'pola-uploads-test-'));
process.env.UPLOAD_ROOT = TEST_UPLOAD_ROOT;

const { uploadProductImage, uploadVerificationDocument } = require('../middlewares/upload');

function buildTestApp() {
  const app = express();
  app.post('/test-image', uploadProductImage.single('image'), (req, res) => {
    res.status(201).json({ filename: req.file.filename, mimetype: req.file.mimetype });
  });
  app.post('/test-document', uploadVerificationDocument.single('document'), (req, res) => {
    res.status(201).json({ filename: req.file.filename, mimetype: req.file.mimetype });
  });
  return app;
}

const productsDir = () => path.join(TEST_UPLOAD_ROOT, 'products');
const documentsDir = () => path.join(TEST_UPLOAD_ROOT, 'documents');

describe('upload middleware (Batch 4)', () => {
  const app = buildTestApp();

  afterAll(() => {
    fs.rmSync(TEST_UPLOAD_ROOT, { recursive: true, force: true });
  });

  test('accepts an allowed image mimetype and stores it under UPLOAD_ROOT/products', async () => {
    const res = await request(app)
      .post('/test-image')
      .attach('image', Buffer.from('fake-png-bytes'), { filename: 'tomato.png', contentType: 'image/png' });

    expect(res.status).toBe(201);
    expect(res.body.filename).toMatch(/\.png$/);
    expect(fs.readdirSync(productsDir())).toContain(res.body.filename);
  });

  test('rejects an unsupported image mimetype before it touches storage', async () => {
    const before = fs.readdirSync(productsDir()).length;

    const res = await request(app)
      .post('/test-image')
      .attach('image', Buffer.from('not-an-image'), { filename: 'malware.exe', contentType: 'application/x-msdownload' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Unsupported file type/);
    expect(fs.readdirSync(productsDir())).toHaveLength(before);
  });

  test('rejects an oversized image (>5MB)', async () => {
    const oversized = Buffer.alloc(6 * 1024 * 1024, 'a'); // 6MB, over the 5MB image limit

    const res = await request(app)
      .post('/test-image')
      .attach('image', oversized, { filename: 'huge.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('File is too large');
  });

  test('accepts an allowed verification-document mimetype (PDF)', async () => {
    const res = await request(app)
      .post('/test-document')
      .attach('document', Buffer.from('%PDF-1.4 fake pdf bytes'), { filename: 'id.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(201);
    expect(res.body.filename).toMatch(/\.pdf$/);
    expect(fs.readdirSync(documentsDir())).toContain(res.body.filename);
  });

  test('rejects an unsupported document mimetype before it touches storage', async () => {
    const before = fs.readdirSync(documentsDir()).length;

    const res = await request(app)
      .post('/test-document')
      .attach('document', Buffer.from('console.log(1)'), { filename: 'script.js', contentType: 'application/javascript' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Unsupported file type/);
    expect(fs.readdirSync(documentsDir())).toHaveLength(before);
  });

  test('rejects an oversized document (>10MB)', async () => {
    const oversized = Buffer.alloc(11 * 1024 * 1024, 'a'); // 11MB, over the 10MB document limit

    const res = await request(app)
      .post('/test-document')
      .attach('document', oversized, { filename: 'huge.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('File is too large');
  });
});
