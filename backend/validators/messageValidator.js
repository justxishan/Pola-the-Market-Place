const { z } = require('zod');

// Batch 6 — Customer Messaging.
// POST /api/farmers/conversations/:id/messages
const sendMessageSchema = z.object({
  body: z.string().trim().min(1, 'Message body is required').max(2000, 'Message must be 2000 characters or fewer')
}).strict();

module.exports = { sendMessageSchema };
