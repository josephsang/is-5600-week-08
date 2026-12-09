const { create, get, list, edit } = require('../orders');
const orderData = require('../data/order1.json');
const helper = require('./test-utils/productTestHelper');
const db = require('../db');

describe('Orders Module', () => {
  let createdOrder;
  let seededOrders;

  beforeAll(async () => {
    await db.connection.asPromise();
    await helper.setupTestData();
    seededOrders = await helper.createTestOrders(5);
  });

  afterAll(async () => {
    try {
      await helper.cleanupTestData();
    } finally {
      await db.disconnect();
    }
  });

  test('list includes the five seeded orders', async () => {
    const orders = await list();
    const ids = orders.map(order => order._id);

    expect(orders.length).toBeGreaterThanOrEqual(5);
    expect(ids).toEqual(
      expect.arrayContaining(seededOrders.map(order => order._id))
    );
  });

  test('create saves an order with existing products', async () => {
    const fields = {
      ...orderData,
      products: [...helper.testProductIds],
    };

    const order = await create(fields);
    helper.testOrderIds.push(order._id);

    expect(order).toBeDefined();
    expect(order.buyerEmail).toBe(orderData.buyerEmail);
    expect(order.status).toBe(orderData.status);
    expect(order.products.map(product => product._id))
      .toEqual(helper.testProductIds);

    const saved = await get(order._id);
    expect(saved.buyerEmail).toBe(fields.buyerEmail);
  });

  describe('get and edit', () => {
    beforeEach(async () => {
      createdOrder = await helper.createTestOrder(99);
    });

    test('get returns the matching order and populated products', async () => {
      const order = await get(createdOrder._id);

      expect(order).toBeDefined();
      expect(order).not.toBeNull();
      expect(order._id).toBe(createdOrder._id);
      expect(order.buyerEmail).toBe(createdOrder.buyerEmail);
      expect(order.products[0]._id)
        .toBe(createdOrder.products[0]._id);
      expect(order.products[0].urls.regular)
        .toEqual(expect.any(String));
    });

    test('edit persists the requested changes', async () => {
      const change = {
        buyerEmail: 'updated@example.com',
        status: 'COMPLETED',
      };

      const editedOrder = await edit(createdOrder._id, change);

      expect(editedOrder).toBeDefined();
      expect(editedOrder._id).toBe(createdOrder._id);
      expect(editedOrder.buyerEmail).toBe(change.buyerEmail);
      expect(editedOrder.status).toBe(change.status);

      const savedOrder = await get(createdOrder._id);
      expect(savedOrder.buyerEmail).toBe(change.buyerEmail);
      expect(savedOrder.status).toBe(change.status);
    });
  });
});
