import { test as base, request, APIRequestContext, APIResponse } from '@playwright/test';

export interface Product {
  id?: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number };
}

export interface Cart {
  id: number;
  userId: number;
  date: string;
  products: { productId: number; quantity: number }[];
}

// Define a custom fixture type

type ApiFixtures = {
  api: APIRequestContext;

  //Helpers
  getProductsByCategory: (category: string) => Promise<Product[]>;
  getInStockProducts: (products: Product[]) => Product[];
  getCheapestProduct: (products: Product[]) => Product;
  addToCart: (args: {
    userId: number;
    date: string;
    products: { productId: number; quantity: number }[];
  }) => Promise<Cart>;

  getProductById: (id: number) => Promise<APIResponse>;
  uniqueSuffix: string;
  createProduct: (p: Product) => Promise<APIResponse>;
  listProducts: () => Promise<any[]>;
  pickLowestRated: (products: Product[]) => Product;
  deleteProduct: (id: number) => Promise<APIResponse>;
};

// Extend base test with environment-aware credentials
export const test = base.extend<ApiFixtures>({
  api: async ({}, use) => {
    const apiContext = await request.newContext({
      baseURL: 'https://fakestoreapi.com',
      extraHTTPHeaders: { 'Content-Type': 'application/json' },
    });
    await use(apiContext);
  },

  getProductsByCategory: async ({ api }, use) => {
    await use(async (category: string) => {
      const response = await api.get(`/products/category/${encodeURIComponent(category)}`);
      const products: Product[] = await response.json();
      return products;
    });
  },

  getInStockProducts: async ({}, use) => {
    await use((products: Product[]) => {
      return products.filter(p => (p.rating?.count ?? 0) > 0);
    });
  },

  getCheapestProduct: async ({}, use) => {
    await use((products: Product[]) => {
      return products.reduce((prev, curr) => (prev.price < curr.price ? prev : curr));
    });
  },

  addToCart: async ({ api }, use) => {
    await use(async ({ userId, date, products }) => {
      const response = await api.post(`/carts`, {
        data: {
          userId,
          date,
          products: products,
        },
      });
      const cart: Cart = await response.json();
      return cart;
    });
  },

  getProductById: async ({ api }, use) => {
    await use(async (id: number) => {
      const response = await api.get(`/products/${id}`);
      return response;
    });
  },

  uniqueSuffix: async ({}, use) => {
    await use(`${Date.now()}.toString()`);
  },

  createProduct: async ({ api }, use) => {
    await use(async (p: Product) => {
      const res = await api.post(`/products`, { data: p });
      return res;
    });
  },

  listProducts: async ({ api }, use) => {
    await use(async () => {
      const res = await api.get(`/products`);
      expect(res.ok()).toBeTruthy();
      return await res.json();
    });
  },

  pickLowestRated: async ({}, use) => {
    await use((products: Product[]) => {
      const withRatings = products
        .filter(p => typeof p?.id === 'number')
        .filter(p => typeof p?.rating?.rate === 'number');

      expect(withRatings.length, 'No products with rating.rate found').toBeGreaterThan(0);

      return withRatings.reduce((min, cur) => {
        const curRate = cur.rating!.rate;
        const minRate = min.rating!.rate;
        // If tie, keep the first one encountered.
        return curRate < minRate ? cur : min;
      });
    });
  },
  deleteProduct: async ({ api }, use) => {
    await use(async (id: number) => {
      const deleteRes = await api.delete(`/products/${id}`);
      return deleteRes;
    });
  },
});

export const expect = base.expect;
