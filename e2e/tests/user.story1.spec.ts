import { test, expect } from '../fixtures/api-fixtures';

test.describe('User Story 1: view all available products ', () => {
  test('Add a cheapest in-stock electronics item to the cart with correct price & quantity', async ({
    api,
    getProductsByCategory,
    getInStockProducts,
    getCheapestProduct,
    addToCart,
    getProductById,
  }) => {
    // Get products by a specific category (electronics)
    const category = 'electronics';
    const products = await getProductsByCategory(category);

    await test.step('--- AC1: product must belong to a specific category (electronics)', async () => {
      expect(products.length).toBeGreaterThan(0);
      console.log('AC1: All electronics products:');
      console.log('==============================');
      console.log(products);
    });

    // Get only in-stock products
    const inStock = getInStockProducts(products);
    console.log('In-stock products:');
    console.log('==================');
    console.log(inStock);

    await test.step('--- AC2: Only in-stock products are considered for adding to cart', async () => {
      expect(inStock.length).toBeGreaterThan(0);
    });

    if (inStock.length === 0) {
      throw new Error('No electronics products in stock');
    }

    // Find the cheapest by price
    const cheapestProduct = getCheapestProduct(inStock);
    console.log('Cheapest product:', cheapestProduct);
    expect(cheapestProduct.category).toBe(category);

    // Add to cart (assume userId 1 and quantity 1)
    const cart = await addToCart({
      userId: 1,
      date: new Date().toISOString().split('T')[0],
      products: [{ productId: cheapestProduct.id!, quantity: 1 }],
    });

    console.log('Cart details:');
    console.log('==============');
    console.log(cart);

    await test.step('--- AC3: once added, cart product should appear with correct quantity', async () => {
      expect(cart.products).toContainEqual({ productId: cheapestProduct.id, quantity: 1 });
    });

    const addedProduct = await getProductById(cheapestProduct.id!);
    await test.step(' --- AC3: correct price (API does not support price in cart, so we verify from product data)', async () => {
      const addedProductData = await addedProduct.json();
      expect(addedProductData.price).toBe(cheapestProduct.price);
    });

    // Clean up

    await api.dispose();
  });
});
