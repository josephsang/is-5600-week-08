jest.mock('../db', () => require('./db.mock').mockDb);

const { list, get, destroy } = require('../products');
const {
  mockProducts,
  mockModel,
  mockQuery,
} = require('./db.mock');

describe('Product Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('list returns products and applies pagination', async () => {
    const products = await list({ offset: 2, limit: 10 });

    expect(products).toEqual(mockProducts);
    expect(products[0].description).toBe('Product 1');
    expect(products[1].description).toBe('Product 2');
    expect(mockModel.find).toHaveBeenCalledWith({});
    expect(mockQuery.sort).toHaveBeenCalledWith({ _id: 1 });
    expect(mockQuery.skip).toHaveBeenCalledWith(2);
    expect(mockQuery.limit).toHaveBeenCalledWith(10);
  });

  test('get retrieves the requested product', async () => {
    mockModel.findById.mockResolvedValue(mockProducts[0]);

    const product = await get('product-1');

    expect(mockModel.findById).toHaveBeenCalledWith('product-1');
    expect(product._id).toBe('product-1');
    expect(product.description).toBe('Product 1');
  });

  test('destroy deletes the requested product', async () => {
    mockModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

    const result = await destroy('product-1');

    expect(mockModel.deleteOne).toHaveBeenCalledWith({
      _id: 'product-1',
    });
    expect(result.deletedCount).toBe(1);
  });
});
