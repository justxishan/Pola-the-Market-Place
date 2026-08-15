// Shared in-memory MongoDB setup for tests, per parent roadmap §7's
// recommended stack (Jest + Supertest + mongodb-memory-server) — spins up
// an ephemeral Mongo instance per test run instead of hitting the real
// Atlas cluster. Every test file that touches the DB should call
// connect()/closeAndClear() from its own beforeAll/afterAll, and clearAll()
// between tests to keep them independent of each other.
//
// Uses MongoMemoryReplSet (a single-node replica set), NOT plain
// MongoMemoryServer. orderService.placeOrder uses a Mongoose session/
// transaction (session.withTransaction), and MongoDB only supports
// transactions on a replica set or mongos — a standalone MongoMemoryServer
// throws "Transaction numbers are only allowed on a replica set member or
// mongos" the moment any transactional code runs against it. A single-node
// replica set behaves like a real one for transaction purposes while still
// being fully in-memory and just as fast to spin up.
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

let replset;

exports.connect = async () => {
  replset = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = replset.getUri();
  await mongoose.connect(uri);
};

exports.closeAndClear = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (replset) await replset.stop();
};

exports.clearAll = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};
