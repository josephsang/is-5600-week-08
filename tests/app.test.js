jest.mock('../products', () => ({
  list: jest.fn(),
}));

jest.mock('../orders', () => ({
  list: jest.fn(),
}));

const request = require('supertest');
const Products = require('../products');
const Orders = require('../orders');
const app = require('../app');

describe('The Express Server', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET / returns the home page', async () => {
    const response = await request(app).get('/');

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toMatch(/html/);
  });

  test('GET /products returns products from the service', async () => {
    const products = [
      { _id: 'product-1', description: 'Test print' },
    ];
    Products.list.mockResolvedValue(products);

    const response = await request(app).get('/products');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(products);
    expect(Products.list).toHaveBeenCalledWith({
      offset: 0,
      limit: 25,
      tag: undefined,
    });
  });

  test('GET /orders returns orders from the service', async () => {
    const orders = [
      {
        _id: 'order-1',
        buyerEmail: 'buyer@example.com',
        products: ['product-1'],
        status: 'PENDING',
      },
    ];
    Orders.list.mockResolvedValue(orders);

    const response = await request(app).get('/orders');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(orders);
    expect(Orders.list).toHaveBeenCalledWith({
      offset: 0,
      limit: 25,
      productId: undefined,
      status: undefined,
    });
  });
});
