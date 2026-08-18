export type ProductStatus = "published" | "draft";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | undefined;
}

export interface ProductVariant {
  id: string;
  name: string;
  options: string[];
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number | undefined;
  categoryId: string;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  status: ProductStatus;
  featured: boolean;
  bestSeller: boolean;
  salesCount: number;
  specifications: ProductSpecification[];
  variants: ProductVariant[];
  createdAt: string;
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
}

export type CustomerStatus = "active" | "disabled";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  status: CustomerStatus;
  createdAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "card" | "paypal";

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  variants?: Record<string, string> | undefined;
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  country: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  notes?: string | undefined;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "owner" | "admin";
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  description: string;
  contactEmail: string;
  phone: string;
  address: string;
  currency: string;
  currencySymbol: string;
  shippingFlatRate: number;
  freeShippingThreshold: number;
  socials: {
    instagram: string;
    twitter: string;
    facebook: string;
  };
  seoTitle: string;
  seoDescription: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
  variants?: Record<string, string> | undefined;
}
