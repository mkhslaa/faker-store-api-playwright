import { test, expect, Product } from '../fixtures/api-fixtures';

test.describe('User Story 3 - Delete lowest-rated product', () => {
  test('deletes product with lowest rating and verifies 404 + not in listings', async ({
    listProducts,
    pickLowestRated,
    deleteProduct,
    getProductById,
  }) => {
    // --- Ac1: list products, find lowest-rated, delete it ---
    const products = await listProducts();
    const toDelete = pickLowestRated(products);

    await test.step('--- AC1: find lowest-rated product is deleted', async () => {
      const deleteRes = await deleteProduct(toDelete.id!);
      expect.soft(deleteRes.ok()).toBeTruthy();
      expect.soft(deleteRes.status()).toBe(204);
    });

    await test.step('--- AC2:verify deleted product not in listing ---', async () => {
      const productsAfterDelete = await listProducts();
      const found = productsAfterDelete.find(p => p.id === toDelete.id);
      expect
        .soft(found, `Deleted product with id=${toDelete.id} still found in listing`)
        .toBeUndefined();
    });

    await test.step('--- Ac3: verify deleted product returns 404 on get ---', async () => {
      const getRes = await getProductById(toDelete.id!);
      expect.soft(getRes.status()).toBe(404);
    });
  });
});
