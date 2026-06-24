import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product, CartItem, Order, OrderStatus } from '../types/store';
import { useAuth } from './AuthContext';

interface StoreContextType {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewsCount'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  clearCart: () => void;
  placeOrder: (shippingAddress: { name: string; phone: string; address: string; city: string; }, paymentMethod: string) => { success: boolean; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'p-1',
    name: 'Arduino Uno R3 (Chính Hãng CH340)',
    category: 'Vi Điều Khiển',
    price: 150000,
    stock: 25,
    image: 'arduino_uno',
    description: 'Bo mạch phát triển vi điều khiển cơ bản và phổ biến nhất cho người mới bắt đầu học điện tử và lập trình vi điều khiển.',
    specifications: {
      'Vi điều khiển': 'ATmega328P',
      'Điện áp hoạt động': '5V',
      'Điện áp đầu vào': '7-12V',
      'Chân Digital I/O': '14 (trong đó 6 chân PWM)',
      'Chân Analog Input': '6',
      'Dòng điện mỗi chân I/O': '20 mA',
      'Bộ nhớ Flash': '32 KB (ATmega328P)'
    },
    rating: 4.8,
    reviewsCount: 124
  },
  {
    id: 'p-2',
    name: 'ESP32 NodeMCU Wifi + Bluetooth',
    category: 'Vi Điều Khiển',
    price: 120000,
    stock: 45,
    image: 'esp32',
    description: 'Module IoT tích hợp cả kết nối Wifi và Bluetooth tốc độ cao, hỗ trợ 2 nhân xử lý mạnh mẽ, hoàn hảo cho các dự án nhà thông minh.',
    specifications: {
      'Vi xử lý': 'Tensilica Xtensa Dual-Core 32-bit LX6',
      'Điện áp hoạt động': '3.3V',
      'Kết nối không dây': 'Wi-Fi 802.11 b/g/n, Bluetooth BLE 4.2',
      'SRAM': '520 KB',
      'Flash': '4 MB',
      'Chân GPIO': '36 chân'
    },
    rating: 4.9,
    reviewsCount: 88
  },
  {
    id: 'p-3',
    name: 'Cảm Biến Nhiệt Độ & Độ Ẩm DHT22',
    category: 'Cảm Biến',
    price: 95000,
    stock: 15,
    image: 'dht22',
    description: 'Cảm biến nhiệt độ và độ ẩm kỹ thuật số độ chính xác cao, phản hồi nhanh và chống nhiễu tốt hơn dòng DHT11.',
    specifications: {
      'Điện áp cấp': '3 - 5.5 VDC',
      'Khoảng đo nhiệt độ': '-40°C đến 80°C (sai số ±0.5°C)',
      'Khoảng đo độ ẩm': '0% - 100% RH (sai số ±2% RH)',
      'Chuẩn giao tiếp': 'Single-bus (1 chân truyền dữ liệu)'
    },
    rating: 4.7,
    reviewsCount: 56
  },
  {
    id: 'p-4',
    name: 'Động Cơ Servo SG90 9g (Góc Quay 180°)',
    category: 'Động Cơ / Actuator',
    price: 35000,
    stock: 120,
    image: 'servo_sg90',
    description: 'Động cơ servo kích thước siêu nhỏ, trọng lượng nhẹ, góc quay 180 độ, lý tưởng cho robot nhỏ, cánh tay robot và mô hình máy bay.',
    specifications: {
      'Điện áp hoạt động': '4.8 VDC',
      'Lực kéo (Torque)': '1.8 kg/cm (4.8V)',
      'Tốc độ phản hồi': '0.1s / 60 độ (4.8V)',
      'Góc quay': '180 độ',
      'Trọng lượng': '9g',
      'Chất liệu bánh răng': 'Nhựa cao cấp'
    },
    rating: 4.5,
    reviewsCount: 201
  },
  {
    id: 'p-5',
    name: 'Màn Hình OLED 0.96 inch I2C (128x64)',
    category: 'Hiển Thị',
    price: 65000,
    stock: 30,
    image: 'oled_096',
    description: 'Màn hình hiển thị OLED nhỏ gọn, độ tương phản cao, tự phát sáng không cần đèn nền, giao tiếp I2C tiện lợi chỉ với 2 chân tín hiệu.',
    specifications: {
      'Kích thước màn hình': '0.96 inch',
      'Độ phân giải': '128 x 64 pixels',
      'Chip driver': 'SSD1306',
      'Giao tiếp': 'I2C (Địa chỉ 0x3C hoặc 0x3D)',
      'Điện áp cấp nguồn': '3.3V - 5V',
      'Màu sắc hiển thị': 'Xanh Dương / Vàng-Xanh'
    },
    rating: 4.8,
    reviewsCount: 79
  },
  {
    id: 'p-6',
    name: 'Mạch Cầu H Điều Khiển Động Cơ L298N',
    category: 'Module Driver',
    price: 50000,
    stock: 22,
    image: 'l298n',
    description: 'Module lái động cơ DC kép hoặc động cơ bước công suất cao, tích hợp IC L298N và tản nhiệt lớn.',
    specifications: {
      'Chip điều khiển': 'L298N',
      'Điện áp hoạt động': '5V - 35V',
      'Dòng tối đa mỗi kênh': '2A',
      'Công suất cực đại': '25W',
      'Kiểu mạch': 'Cầu H đôi (điều khiển 2 động cơ DC độc lập)'
    },
    rating: 4.6,
    reviewsCount: 63
  },
  {
    id: 'p-7',
    name: 'Hộp Điện Trở Metal Film Vòng Màu 1/4W (300 chiếc)',
    category: 'Linh Kiện Thụ Động',
    price: 45000,
    stock: 60,
    image: 'resistor_kit',
    description: 'Bộ sản phẩm gồm 30 giá trị điện trở thông dụng khác nhau, mỗi giá trị có 10 chiếc điện trở chân đồng chất lượng cao.',
    specifications: {
      'Số lượng': '300 chiếc (30 giá trị khác nhau)',
      'Công suất điện trở': '1/4 W (0.25W)',
      'Sai số cản kháng': '± 1% (Vòng màu metal film)',
      'Dải giá trị': 'Từ 10 Ohm đến 1M Ohm'
    },
    rating: 4.4,
    reviewsCount: 342
  }
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, deductBalance } = useAuth();

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('electro_products');
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('electro_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('electro_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('electro_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('electro_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('electro_orders', JSON.stringify(orders));
  }, [orders]);

  // Product CRUD
  const addProduct = (p: Omit<Product, 'id' | 'rating' | 'reviewsCount'>) => {
    const newProduct: Product = {
      ...p,
      id: `p-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 0
    };
    setProducts(prev => [newProduct, ...prev]);
  };

  const updateProduct = (p: Product) => {
    setProducts(prev => prev.map(item => item.id === p.id ? p : item));
    // Also update products in cart if details changed
    setCart(prev => prev.map(item => item.product.id === p.id ? { ...item, product: p } : item));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(item => item.id !== id));
    // Remove from cart if deleted
    setCart(prev => prev.filter(item => item.product.id !== id));
  };

  // Cart Management
  const addToCart = (product: Product, quantity = 1) => {
    if (currentUser?.role === 'admin') return; // Admins cannot buy/add to cart!

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        // Enforce stock limit
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: newQty } : item);
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId);
    const maxStock = product ? product.stock : 99;
    const cleanQty = Math.max(1, Math.min(quantity, maxStock));
    
    setCart(prev => prev.map(item => 
      item.product.id === productId ? { ...item, quantity: cleanQty } : item
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Order Placement
  const placeOrder = (
    shippingAddress: { name: string; phone: string; address: string; city: string; },
    paymentMethod: string
  ): { success: boolean; error?: string } => {
    if (!currentUser) {
      return { success: false, error: 'Vui lòng đăng nhập để tiếp tục thanh toán.' };
    }
    if (currentUser.role === 'admin') {
      return { success: false, error: 'Tài khoản Quản trị viên (Admin) không được phép mua hàng.' };
    }
    if (cart.length === 0) {
      return { success: false, error: 'Giỏ hàng của bạn đang trống.' };
    }

    // Check stock issues
    for (const item of cart) {
      const product = products.find(p => p.id === item.product.id);
      if (!product) {
        return { success: false, error: `Sản phẩm ${item.product.name} không còn tồn tại.` };
      }
      if (product.stock < item.quantity) {
        return { success: false, error: `Sản phẩm ${product.name} không đủ số lượng tồn kho (Còn lại: ${product.stock}).` };
      }
    }

    const total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    // Deduct user balance
    const paymentSuccess = deductBalance(total);
    if (!paymentSuccess) {
      return { success: false, error: 'Số dư trong tài khoản không đủ. Vui lòng nạp thêm tiền.' };
    }

    // Deduct product stocks
    setProducts(prev => prev.map(p => {
      const cartItem = cart.find(item => item.product.id === p.id);
      if (cartItem) {
        return { ...p, stock: p.stock - cartItem.quantity };
      }
      return p;
    }));

    // Create Order
    const newOrder: Order = {
      id: `dh-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      items: [...cart],
      total,
      status: 'pending',
      date: new Date().toISOString().split('T')[0] + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      shippingAddress,
      paymentMethod
    };

    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    return { success: true };
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  return (
    <StoreContext.Provider value={{
      products,
      cart,
      orders,
      addProduct,
      updateProduct,
      deleteProduct,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      placeOrder,
      updateOrderStatus
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
