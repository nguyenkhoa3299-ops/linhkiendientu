import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { ShoppingCart, Shield, LogOut, X, Trash2, Plus, Minus, Cpu } from 'lucide-react';
import { MockAuthWidget } from '../MockAuthWidget/MockAuthWidget';
import { ToastContainer, showToast } from '../UI/Toast';
import { ProductIcon } from '../ProductCard/ProductIcon';
import styles from './Layout.module.css';

export const formatVND = (value: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

interface LayoutProps {
  children?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const { cart, removeFromCart, updateCartQty } = useStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  const handleLogout = () => {
    logout();
    showToast('Đã đăng xuất tài khoản', 'info');
    navigate('/');
  };

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    navigate('/cart');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <ToastContainer />
      
      {/* Header Section */}
      <header className={styles.header}>
        <div className={`${styles.navContainer} container`}>
          <Link to="/" className={styles.logo}>
            <Cpu size={24} className="pulse-glow" style={{ color: 'var(--color-primary)' }} />
            <span>ELECTRO<span style={{ color: '#fff' }}>CIRCUITS</span></span>
          </Link>

          <nav className={styles.navLinks}>
            <NavLink to="/" className={({ isActive }) => `${styles.navLink} ${isActive && location.pathname === '/' ? styles.navLinkActive : ''}`}>
              Cửa Hàng
            </NavLink>
            
            {currentUser && currentUser.role === 'user' && (
              <NavLink to="/profile" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>
                Đơn Hàng Của Tôi
              </NavLink>
            )}

            {currentUser && currentUser.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}>
                <Shield size={14} style={{ marginRight: '4px' }} />
                Quản Trị Viên
              </NavLink>
            )}
          </nav>

          <div className={styles.rightNav}>
            {/* Display Wallet Balance for normal Users */}
            {currentUser && currentUser.role === 'user' && (
              <div className={styles.balancePill}>
                <span>Ví:</span>
                <span>{formatVND(currentUser.balance)}</span>
              </div>
            )}

            {/* Shopping Cart button for Guest/User, hidden for Admin */}
            {(!currentUser || currentUser.role === 'user') && (
              <button className={styles.cartBtn} onClick={() => setIsCartOpen(true)} aria-label="Open Shopping Cart">
                <ShoppingCart size={20} />
                {totalCartQty > 0 && <span className={styles.cartBadge}>{totalCartQty}</span>}
              </button>
            )}

            {/* User status & Logout */}
            {currentUser ? (
              <div className={styles.userMenu}>
                <div className={`${styles.avatar} ${currentUser.role === 'admin' ? styles.adminAvatar : ''}`}>
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <button onClick={handleLogout} className={styles.navLink} title="Đăng xuất">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className={styles.userMenu}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>GUEST MODE</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1, padding: '40px 0' }} className="fade-in">
        <div className="container">
          {children}
        </div>
      </main>

      {/* Footer Section */}
      <footer className={styles.footer}>
        <div className={`${styles.footerGrid} container`}>
          <div className={styles.footerBrand}>
            <div className={styles.footerBrandLogo}>ELECTROCIRCUITS</div>
            <p style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
              Nhà cung cấp linh kiện điện tử, module cảm biến, thiết bị IoT và phụ kiện robot hàng đầu Việt Nam. Chất lượng tối ưu, phục vụ chuyên nghiệp.
            </p>
          </div>
          <div className={styles.footerLinksWrapper}>
            <div className={styles.footerCol}>
              <h4>Sản Phẩm</h4>
              <div className={styles.footerLinks}>
                <Link to="/">Vi Điều Khiển</Link>
                <Link to="/">Cảm Biến</Link>
                <Link to="/">Động Cơ / Actuator</Link>
                <Link to="/">Màn Hinh Hiển Thị</Link>
              </div>
            </div>
            <div className={styles.footerCol}>
              <h4>Hệ Thống</h4>
              <div className={styles.footerLinks}>
                <Link to="/admin">Trang Quản Trị</Link>
                <Link to="/profile">Hồ Sơ & Đơn Hàng</Link>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Chức năng được giả lập đầy đủ thông qua mockauth & localStorage.</span>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.copyright}>
          <div className="container">
            &copy; 2026 ElectroCircuits Co., Ltd. Tất cả quyền được bảo lưu. Thiết kế và hoàn thiện chỉnh chu bởi Antigravity.
          </div>
        </div>
      </footer>

      {/* Shopping Cart Drawer Overlay */}
      {isCartOpen && (
        <div className={styles.drawerOverlay} onClick={() => setIsCartOpen(false)}>
          <div className={styles.drawer} onClick={e => e.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <h3>
                <ShoppingCart size={20} style={{ color: 'var(--color-primary)' }} />
                Giỏ Hàng
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({totalCartQty} món)</span>
              </h3>
              <button className={styles.closeDrawerBtn} onClick={() => setIsCartOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.drawerContent}>
              {cart.length === 0 ? (
                <div className={styles.emptyCart}>
                  <ShoppingCart size={48} style={{ color: 'var(--text-muted)' }} />
                  <p>Giỏ hàng của bạn đang trống</p>
                  <button className="btn btn-primary btn-sm" onClick={() => setIsCartOpen(false)}>
                    Tiếp tục mua sắm
                  </button>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.product.id} className={styles.drawerItem}>
                    <div className={styles.drawerItemImg}>
                      <ProductIcon name={item.product.image} size={36} />
                    </div>
                    <div className={styles.drawerItemDetails}>
                      <div className={styles.drawerItemName}>{item.product.name}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className={styles.drawerItemPrice}>{formatVND(item.product.price)}</span>
                        <div className={styles.drawerItemQty}>
                          <button className={styles.qtyBtn} onClick={() => updateCartQty(item.product.id, item.quantity - 1)}>
                            <Minus size={10} />
                          </button>
                          <span className={styles.qtyValue}>{item.quantity}</span>
                          <button className={styles.qtyBtn} onClick={() => updateCartQty(item.product.id, item.quantity + 1)}>
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <button className={styles.removeDrawerItem} onClick={() => removeFromCart(item.product.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className={styles.drawerFooter}>
                <div className={styles.summaryRow}>
                  <span>Tạm tính:</span>
                  <span className={styles.summaryRowTotal}>{formatVND(totalCartPrice)}</span>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleCheckoutClick}>
                  Xem Giỏ Hàng & Thanh Toán
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Mock Authentication Tool */}
      <MockAuthWidget />
    </div>
  );
};
