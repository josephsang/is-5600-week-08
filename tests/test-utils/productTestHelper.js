const fixtures = require('../../data/full-products.json');
const Products = require('../../products');
const Orders = require('../../orders');
const db = require('../../db');

const helper = {
  testProductIds: [],
  testOrderIds: [],

  async setupTestData() {
    for (const fixture of fixtures.slice(0, 2)) {
      const { _id, id, ...fields } = fixture;
      const product = await Products.create(fields);
      this.testProductIds.push(product._id);
    }
  },

  async createTestOrder(index = 0) {
    if (this.testProductIds.length === 0) {
      throw new Error('Create test products first.');
    }

    const order = await Orders.create({
      buyerEmail: `buyer${index}@example.com`,
      products: [
        this.testProductIds[index % this.testProductIds.length],
      ],
      status: 'CREATED',
    });

    this.testOrderIds.push(order._id);
    return order;
  },

  async createTestOrders(count = 5) {
    const orders = [];
    for (let index = 0; index < count; index++) {
      orders.push(await this.createTestOrder(index));
    }
    return orders;
  },

  async cleanupTestData() {
    await db.model('Order').deleteMany({
      _id: { $in: this.testOrderIds },
    });

    await db.model('Product').deleteMany({
      _id: { $in: this.testProductIds },
    });

    this.testOrderIds = [];
    this.testProductIds = [];
  },
};

module.exports = helper;
