/**
 * Mock API / service layer.
 *
 * Every UI component talks to this module only. Data currently lives in
 * localStorage (seeded from src/data/seed.ts) but each function is async and
 * returns plain DTOs, so swapping the bodies for `fetch("/api/...")` calls
 * against a real REST backend requires no changes in the UI.
 */
import {
  seedAdmin,
  seedCategories,
  seedCustomers,
  seedMessages,
  seedOrders,
  seedProducts,
  seedReviews,
  seedSettings,
} from "@/data/seed";
import { readStore, removeStore, writeStore } from "@/services/storage";
import { slugify, uid } from "@/lib/format";
import type {
  AdminUser,
  Category,
  ContactMessage,
  Customer,
  Order,
  OrderStatus,
  Product,
  Review,
  StoreSettings,
} from "@/types";

const KEYS = {
  products: "products",
  categories: "categories",
  reviews: "reviews",
  customers: "customers",
  orders: "orders",
  messages: "messages",
  settings: "settings",
  session: "admin-session",
} as const;

function load<T>(key: string, seed: T): T {
  const existing = readStore<T | null>(key, null);
  if (existing === null || existing === undefined) {
    writeStore(key, seed);
    return seed;
  }
  return existing;
}

const delay = (ms = 140) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------------------------------- products --------------------------------- */

export function getProductsSync(): Product[] {
  return load(KEYS.products, seedProducts);
}

export interface ProductQuery {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "rating" | "popular";
  page?: number;
  pageSize?: number;
  includeDrafts?: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export const productsApi = {
  async list(query: ProductQuery = {}): Promise<Paginated<Product>> {
    await delay();
    const {
      search = "",
      categoryId,
      minPrice,
      maxPrice,
      minRating = 0,
      sort = "newest",
      page = 1,
      pageSize = 6,
      includeDrafts = false,
    } = query;

    let items = getProductsSync().filter((p) => includeDrafts || p.status === "published");

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    if (categoryId && categoryId !== "all") items = items.filter((p) => p.categoryId === categoryId);
    if (typeof minPrice === "number") items = items.filter((p) => p.price >= minPrice);
    if (typeof maxPrice === "number") items = items.filter((p) => p.price <= maxPrice);
    if (minRating > 0) items = items.filter((p) => p.rating >= minRating);

    items = [...items].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating;
        case "popular":
          return b.salesCount - a.salesCount;
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    const total = items.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), pageCount);
    return {
      items: items.slice((safePage - 1) * pageSize, safePage * pageSize),
      total,
      page: safePage,
      pageSize,
      pageCount,
    };
  },

  async all(): Promise<Product[]> {
    await delay();
    return getProductsSync();
  },

  async featured(limit = 4): Promise<Product[]> {
    await delay();
    return getProductsSync()
      .filter((p) => p.status === "published" && p.featured)
      .slice(0, limit);
  },

  async topRated(limit = 4): Promise<Product[]> {
    await delay();
    return getProductsSync()
      .filter((p) => p.status === "published")
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      .slice(0, limit);
  },

  async bySlug(slug: string): Promise<Product | null> {
    await delay();
    return getProductsSync().find((p) => p.slug === slug) ?? null;
  },

  async related(product: Product, limit = 4): Promise<Product[]> {
    await delay();
    const all = getProductsSync().filter((p) => p.status === "published" && p.id !== product.id);
    const same = all.filter((p) => p.categoryId === product.categoryId);
    return [...same, ...all.filter((p) => p.categoryId !== product.categoryId)].slice(0, limit);
  },

  async create(input: Omit<Product, "id" | "slug" | "createdAt" | "salesCount">): Promise<Product> {
    await delay();
    const product: Product = {
      ...input,
      id: uid("prd"),
      slug: slugify(input.name) || uid("product"),
      salesCount: 0,
      createdAt: new Date().toISOString(),
    };
    const products = [product, ...getProductsSync()];
    writeStore(KEYS.products, products);
    return product;
  },

  async update(id: string, patch: Partial<Product>): Promise<Product> {
    await delay();
    const products = getProductsSync().map((p) =>
      p.id === id ? { ...p, ...patch, slug: patch.name ? slugify(patch.name) : p.slug } : p,
    );
    writeStore(KEYS.products, products);
    return products.find((p) => p.id === id)!;
  },

  async remove(id: string): Promise<void> {
    await delay();
    writeStore(
      KEYS.products,
      getProductsSync().filter((p) => p.id !== id),
    );
  },
};

/* --------------------------------- categories -------------------------------- */

export const categoriesApi = {
  async list(): Promise<Category[]> {
    await delay(60);
    return load(KEYS.categories, seedCategories);
  },
};

export function getCategoriesSync(): Category[] {
  return load(KEYS.categories, seedCategories);
}

/* ---------------------------------- reviews ---------------------------------- */

function getReviewsSync(): Review[] {
  return load(KEYS.reviews, seedReviews);
}

export const reviewsApi = {
  async list(): Promise<Review[]> {
    await delay();
    return getReviewsSync().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },
  async byProduct(productId: string): Promise<Review[]> {
    await delay();
    return getReviewsSync().filter((r) => r.productId === productId && r.status === "approved");
  },
  async setStatus(id: string, status: Review["status"]): Promise<void> {
    await delay();
    writeStore(
      KEYS.reviews,
      getReviewsSync().map((r) => (r.id === id ? { ...r, status } : r)),
    );
  },
  async remove(id: string): Promise<void> {
    await delay();
    writeStore(
      KEYS.reviews,
      getReviewsSync().filter((r) => r.id !== id),
    );
  },
};

/* --------------------------------- customers --------------------------------- */

function getCustomersSync(): Customer[] {
  return load(KEYS.customers, seedCustomers);
}

export const customersApi = {
  async list(): Promise<Customer[]> {
    await delay();
    return getCustomersSync();
  },
  async byId(id: string): Promise<Customer | null> {
    await delay();
    return getCustomersSync().find((c) => c.id === id) ?? null;
  },
  async setStatus(id: string, status: Customer["status"]): Promise<void> {
    await delay();
    writeStore(
      KEYS.customers,
      getCustomersSync().map((c) => (c.id === id ? { ...c, status } : c)),
    );
  },
  async upsertByEmail(input: Omit<Customer, "id" | "createdAt" | "status">): Promise<Customer> {
    const customers = getCustomersSync();
    const existing = customers.find((c) => c.email.toLowerCase() === input.email.toLowerCase());
    if (existing) {
      const updated = { ...existing, ...input };
      writeStore(
        KEYS.customers,
        customers.map((c) => (c.id === existing.id ? updated : c)),
      );
      return updated;
    }
    const created: Customer = {
      ...input,
      id: uid("cus"),
      status: "active",
      createdAt: new Date().toISOString(),
    };
    writeStore(KEYS.customers, [created, ...customers]);
    return created;
  },
};

/* ----------------------------------- orders ---------------------------------- */

function getOrdersSync(): Order[] {
  return load(KEYS.orders, seedOrders);
}

export const ordersApi = {
  async list(): Promise<Order[]> {
    await delay();
    return getOrdersSync().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },
  async byId(id: string): Promise<Order | null> {
    await delay();
    return getOrdersSync().find((o) => o.id === id) ?? null;
  },
  async byCustomer(customerId: string): Promise<Order[]> {
    await delay();
    return getOrdersSync().filter((o) => o.customerId === customerId);
  },
  async setStatus(id: string, status: OrderStatus): Promise<void> {
    await delay();
    writeStore(
      KEYS.orders,
      getOrdersSync().map((o) => (o.id === id ? { ...o, status } : o)),
    );
  },
  async create(input: Omit<Order, "id" | "number" | "createdAt" | "status">): Promise<Order> {
    await delay(300);
    const orders = getOrdersSync();
    const order: Order = {
      ...input,
      id: uid("ord"),
      number: `ALC-${1046 + orders.length}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    writeStore(KEYS.orders, [order, ...orders]);

    // keep product stock and sales counters in sync
    const products = getProductsSync().map((p) => {
      const line = order.items.find((i) => i.productId === p.id);
      if (!line) return p;
      return {
        ...p,
        stock: Math.max(0, p.stock - line.quantity),
        salesCount: p.salesCount + line.quantity,
      };
    });
    writeStore(KEYS.products, products);
    return order;
  },
};

/* ------------------------------ contact messages ----------------------------- */

function getMessagesSync(): ContactMessage[] {
  return load(KEYS.messages, seedMessages);
}

export const messagesApi = {
  async list(): Promise<ContactMessage[]> {
    await delay();
    return getMessagesSync().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },
  async create(input: Omit<ContactMessage, "id" | "read" | "createdAt">): Promise<ContactMessage> {
    await delay(300);
    const message: ContactMessage = {
      ...input,
      id: uid("msg"),
      read: false,
      createdAt: new Date().toISOString(),
    };
    writeStore(KEYS.messages, [message, ...getMessagesSync()]);
    return message;
  },
  async setRead(id: string, read: boolean): Promise<void> {
    await delay(80);
    writeStore(
      KEYS.messages,
      getMessagesSync().map((m) => (m.id === id ? { ...m, read } : m)),
    );
  },
  async remove(id: string): Promise<void> {
    await delay();
    writeStore(
      KEYS.messages,
      getMessagesSync().filter((m) => m.id !== id),
    );
  },
};

/* ---------------------------------- settings --------------------------------- */

export function getSettingsSync(): StoreSettings {
  return load(KEYS.settings, seedSettings);
}

export const settingsApi = {
  async get(): Promise<StoreSettings> {
    await delay(60);
    return getSettingsSync();
  },
  async update(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    await delay();
    const next = { ...getSettingsSync(), ...patch };
    writeStore(KEYS.settings, next);
    return next;
  },
};

/* ------------------------------------ auth ----------------------------------- */

export interface AdminSession {
  token: string;
  user: Omit<AdminUser, "password">;
}

export function getAdminSession(): AdminSession | null {
  return readStore<AdminSession | null>(KEYS.session, null);
}

export const authApi = {
  async login(email: string, password: string): Promise<AdminSession> {
    await delay(400);
    if (
      email.trim().toLowerCase() !== seedAdmin.email.toLowerCase() ||
      password !== seedAdmin.password
    ) {
      throw new Error("Invalid email or password");
    }
    const session: AdminSession = {
      token: uid("tok"),
      user: { id: seedAdmin.id, name: seedAdmin.name, email: seedAdmin.email, role: seedAdmin.role },
    };
    writeStore(KEYS.session, session);
    return session;
  },
  async logout(): Promise<void> {
    removeStore(KEYS.session);
  },
};

/* ------------------------------- dashboard stats ------------------------------ */

export interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  pendingOrders: number;
  completedOrders: number;
  unreadMessages: number;
  pendingReviews: number;
  bestSellers: { name: string; sales: number }[];
  revenueByDay: { date: string; revenue: number }[];
  ordersByStatus: { status: OrderStatus; count: number }[];
}

export const dashboardApi = {
  async stats(): Promise<DashboardStats> {
    await delay();
    const orders = getOrdersSync();
    const products = getProductsSync();
    const paid = orders.filter((o) => o.status !== "cancelled");

    const revenueByDay: { date: string; revenue: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      const revenue = paid
        .filter((o) => o.createdAt.slice(0, 10) === key)
        .reduce((sum, o) => sum + o.total, 0);
      revenueByDay.push({ date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), revenue });
    }

    const statuses: OrderStatus[] = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalRevenue: paid.reduce((sum, o) => sum + o.total, 0),
      totalCustomers: getCustomersSync().length,
      pendingOrders: orders.filter((o) => ["pending", "confirmed", "processing"].includes(o.status)).length,
      completedOrders: orders.filter((o) => o.status === "delivered").length,
      unreadMessages: getMessagesSync().filter((m) => !m.read).length,
      pendingReviews: getReviewsSync().filter((r) => r.status === "pending").length,
      bestSellers: [...products]
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 5)
        .map((p) => ({ name: p.name, sales: p.salesCount })),
      revenueByDay,
      ordersByStatus: statuses.map((status) => ({
        status,
        count: orders.filter((o) => o.status === status).length,
      })),
    };
  },
};
