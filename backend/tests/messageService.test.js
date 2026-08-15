// Batch 6 — Customer Messaging.
// Covers: a farmer only sees conversations they're part of (BOLA), sending
// a message updates lastMessageAt and fires a notification, thread
// pagination reads oldest-first, and markConversationRead only flips the
// customer's messages.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Farmer = require('../models/Farmer');
const Customer = require('../models/Customer');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

const messageService = require('../services/messageService');

let userCounter = 0;
const uniqueEmail = (label) => `${label}-${++userCounter}@example.com`;

async function makeUser(label, roleName) {
  const role = await Role.findOneAndUpdate(
    { roleName },
    { roleName },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const email = uniqueEmail(label);
  return User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Test',
    lastName: roleName,
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000001',
    termsAccepted: true
  });
}

async function makeFarmer(label = 'farmer') {
  const farmerUser = await makeUser(label, 'Farmer');
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: `Test Farm ${userCounter}` });
  return { farmerUser, farmer };
}

async function makeCustomer(label = 'customer') {
  const customerUser = await makeUser(label, 'Customer');
  const customer = await Customer.create({ userId: customerUser._id });
  return { customerUser, customer };
}

async function makeConversation(farmer, customer, overrides = {}) {
  return Conversation.create({
    farmerId: farmer._id,
    customerId: customer._id,
    lastMessageAt: new Date('2024-01-01T00:00:00Z'),
    ...overrides
  });
}

describe('messageService (Batch 6)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('a farmer only sees conversations they are part of', async () => {
    const { farmerUser, farmer } = await makeFarmer('mine');
    const { farmer: otherFarmer } = await makeFarmer('other');
    const { customer } = await makeCustomer();

    const mine = await makeConversation(farmer, customer);
    await makeConversation(otherFarmer, customer);

    const results = await messageService.getFarmerConversations(farmerUser._id);
    expect(results).toHaveLength(1);
    expect(results[0]._id).toEqual(mine._id);
  });

  test('conversation list is sorted by lastMessageAt, most recent first', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customer: customerA } = await makeCustomer('a');
    const { customer: customerB } = await makeCustomer('b');

    const older = await makeConversation(farmer, customerA, { lastMessageAt: new Date('2024-01-01') });
    const newer = await makeConversation(farmer, customerB, { lastMessageAt: new Date('2024-06-01') });

    const results = await messageService.getFarmerConversations(farmerUser._id);
    expect(results.map((c) => String(c._id))).toEqual([String(newer._id), String(older._id)]);
  });

  test('sending a message updates lastMessageAt and fires a notification to the customer', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customerUser, customer } = await makeCustomer();
    const conversation = await makeConversation(farmer, customer);
    const originalLastMessageAt = conversation.lastMessageAt;

    const message = await messageService.sendMessage(farmerUser._id, conversation._id, 'Your order is ready!');
    expect(message.senderRole).toBe('Farmer');
    expect(message.senderId).toEqual(farmerUser._id);
    expect(message.body).toBe('Your order is ready!');

    const updatedConversation = await Conversation.findById(conversation._id);
    expect(updatedConversation.lastMessageAt.getTime()).toBeGreaterThan(originalLastMessageAt.getTime());

    // notificationService.createNotification is fire-and-forget (not
    // awaited by sendMessage), so give the microtask queue a tick before
    // asserting the notification landed.
    await new Promise((resolve) => setImmediate(resolve));
    const notifications = await Notification.find({ userId: customerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].type).toBe('chat');
  });

  test('a farmer cannot send a message into a conversation they are not part of (BOLA-safe)', async () => {
    const { farmer } = await makeFarmer('owner');
    const { farmerUser: strangerUser } = await makeFarmer('stranger');
    const { customer } = await makeCustomer();
    const conversation = await makeConversation(farmer, customer);

    await expect(
      messageService.sendMessage(strangerUser._id, conversation._id, 'Sneaky message')
    ).rejects.toMatchObject({ statusCode: 404 });

    const messages = await Message.find({ conversationId: conversation._id });
    expect(messages).toHaveLength(0);
  });

  test('getConversationMessages returns the thread oldest-first', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customerUser, customer } = await makeCustomer();
    const conversation = await makeConversation(farmer, customer);

    await Message.create({ conversationId: conversation._id, senderId: customerUser._id, senderRole: 'Customer', body: 'Hi, is this in stock?' });
    await Message.create({ conversationId: conversation._id, senderId: farmerUser._id, senderRole: 'Farmer', body: 'Yes it is!' });

    const { items, total } = await messageService.getConversationMessages(farmerUser._id, conversation._id);
    expect(total).toBe(2);
    expect(items.map((m) => m.body)).toEqual(['Hi, is this in stock?', 'Yes it is!']);
  });

  test('markConversationRead only marks the customer\'s messages as read, not the farmer\'s own', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customerUser, customer } = await makeCustomer();
    const conversation = await makeConversation(farmer, customer);

    const customerMsg = await Message.create({ conversationId: conversation._id, senderId: customerUser._id, senderRole: 'Customer', body: 'Question' });
    const farmerMsg = await Message.create({ conversationId: conversation._id, senderId: farmerUser._id, senderRole: 'Farmer', body: 'Answer' });

    await messageService.markConversationRead(farmerUser._id, conversation._id);

    const updatedCustomerMsg = await Message.findById(customerMsg._id);
    const updatedFarmerMsg = await Message.findById(farmerMsg._id);
    expect(updatedCustomerMsg.readAt).toBeInstanceOf(Date);
    expect(updatedFarmerMsg.readAt).toBeUndefined();
  });
});
