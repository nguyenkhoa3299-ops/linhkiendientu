export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string; // Dynamic rendering key or description
  description: string;
  specifications: Record<string, string>;
  rating: number;
  reviewsCount: number;
}

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  balance: number; // Mock e-wallet balance (User only)
  status: 'active' | 'suspended';
  dateRegistered: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  date: string;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
}
