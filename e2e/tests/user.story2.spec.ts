import { test, expect, Product } from '../fixtures/api-fixtures';

test.describe('User Story 2 - add 3 clothing items', () => {
  test('adds 3 unique clothing items and they appear in listing; duplicates rejected', async ({
    uniqueSuffix,
    createProduct,
    listProducts,
  }) => {
    const suffix = uniqueSuffix;

    // --- Define 3 unique products (unique title) ---
    const p1: Product = {
      title: `Product-1${suffix}`,
      price: 19.99,
      description: 'Product-1 Automated test item',
      image: 'https://i.pravatar.cc',
      category: "men's clothing",
    };

    const p2: Product = {
      title: `Product-2${suffix}`,
      price: 39.99,
      description: 'Product-2 Automated test item',
      image: 'https://i.pravatar.cc',
      category: "men's clothing",
    };

    const p3: Product = {
      title: `Product-3${suffix}`,
      price: 79.99,
      description: 'Product-3 Automated test item',
      image: 'https://i.pravatar.cc',
      category: "men's clothing",
    };

    console.log('3 products to create:', p1, p2, p3);
    // --- Add 3 products via API ---
    const r1 = await createProduct(p1);
    const r2 = await createProduct(p2);
    const r3 = await createProduct(p3);
    expect(r1.status()).toBe(201);
    expect(r2.status()).toBe(201);
    expect(r3.status()).toBe(201);

    const created1 = await r1.json();
    const created2 = await r2.json();
    const created3 = await r3.json();
    expect(created1.title).toBe(p1.title);
    expect(created2.title).toBe(p2.title);
    expect(created3.title).toBe(p3.title);

    // AC1: Unique ids should be assigned
    await test.step(' --- AC1: Unique ids/Names should be assigned', async () => {
      expect(created1.id).toBeTruthy();
      expect(created2.id).toBeTruthy();
      expect(created3.id).toBeTruthy();

      const ids = [created1.id, created2.id, created3.id];
      console.log('Created product IDs:', ids);
      expect.soft(new Set(ids).size).toBe(3);

      // AC1: Unique names/titles should be assigned
      const name1 = created1.title ?? created1.name;
      const name2 = created2.title ?? created2.name;
      const name3 = created3.title ?? created3.name;
      expect.soft(new Set([name1, name2, name3]).size).toBe(3);
    });

    await test.step(' --- AC2: Duplicate IDs/Names should be rejected', async () => {
      //--- AC2: Duplicate IDs should be rejected ---
      // this test is not applicable as server generate the IDs.
      // But if it were possible to set IDs, we would test like this:
      const pDuplicateId: Product = {
        id: created1.id, // duplicate id
        title: `Product-DuplicateID${suffix}`,
        price: 29.99,
        description: 'Product with duplicate ID',
        image: 'https://i.pravatar.cc',
        category: "men's clothing",
      };
      const rDuplicateId = await createProduct(pDuplicateId);
      console.log('Response for duplicate ID product creation:', await rDuplicateId.text());
      expect.soft(rDuplicateId.status()).toBe(400); // Assuming 400 Bad Request for duplicates

      // --- AC2: Duplicate NAME should be rejected ---
      const dupName = { ...p1, price: 21.99 }; // same title as p1
      const dupNameRes = await createProduct(dupName);

      // Your API should return 409 Conflict or 400 Bad Request (choose your contract)
      expect.soft([400, 409, 422]).toContain(dupNameRes.status());
    });

    await test.step(' ---  AC3: newly created products appear in product listing ---', async () => {
      // --- Assert: list all products and verify the 3 new products appear ---
      const allProducts = await listProducts();
      const titles = allProducts.map(p => p.title);
      console.log('All product titles:', titles);
      expect.soft(titles).toContain(p1.title);
      expect.soft(titles).toContain(p2.title);
      expect.soft(titles).toContain(p3.title);
    });
  });
});
