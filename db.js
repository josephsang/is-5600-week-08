const mongoose = require('mongoose');

const testing = process.env.NODE_ENV === 'test';

if (testing && !process.env.MONGODB_URI) {
  throw new Error('The temporary MongoDB test URI is missing.');
}

mongoose.connect(
  process.env.MONGODB_URI ||
    'mongodb://root:example@db:27017/?authSource=admin',
  testing ? { dbName: 'fullstack_prints_test' } : {}
);

module.exports = mongoose;
