import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { ProductIcon } from '../components/ProductCard/ProductIcon';
import { formatVND } from '../components/Layout/Layout';
import { showToast } from '../components/UI/Toast';
import { Trash2, Plus, Minus, CreditCard, ShoppingBag, MapPin, Phone, User, Building, ShieldAlert, Award, FileText } from 'lucide-react';
import styles from './Cart.module.css';

export const Cart: React.FC = () => {
  const { cart, updateCartQty, removeFromCart, placeOrder } = useStore();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Checkout states
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [shippingName, setShippingName] = useState(currentUser?.name || '');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('Hồ Chí Minh');
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'cod'>('wallet');

  // Receipt modal state
  const [placedOrderInfo, setPlacedOrderInfo] = useState<{
    id: string;
    total: number;
    name: string;
    phone: string;
    address: string;
    city: string;
    payment: string;
  } | null>(null);

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shippingFee = totalCartPrice > 500000 ? 0 : 30000; // Free shipping above 500k VND
  const grandTotal = totalCartPrice + shippingFee;

  const handleQtyChange = (productId: string, currentQty: number, delta: number) => {
    updateCartQty(productId, currentQty + delta);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Vui lòng đăng nhập bằng widget ở góc dưới bên phải để mua hàng.', 'error');
      return;
    }
    if (currentUser.role === 'admin') {
      showToast('Tài khoản quản trị viên không thể thực hiện giao dịch!', 'error');
      return;
    }
    if (!shippingName || !shippingPhone || !shippingAddress || !shippingCity) {
      showToast('Vui lòng điền đầy đủ thông tin giao hàng.', 'warning');
      return;
    }

    if (paymentMethod === 'wallet' && currentUser.balance < grandTotal) {
      showToast(`Số dư ví không đủ! (Thiếu ${formatVND(grandTotal - currentUser.balance)})`, 'error');
      return;
    }

    // Call store place order
    const address = {
      name: shippingName,
      phone: shippingPhone,
      address: shippingAddress,
      city: shippingCity
    };
    
    const methodText = paymentMethod === 'wallet' ? 'Ví Điện Tử (Mock E-Wallet)' : 'Thanh Toán Khi Nhận Hàng (COD)';
    const result = placeOrder(address, methodText);

    if (result.success) {
      showToast('Đặt hàng thành công!', 'success');
      // Set placed order for invoice receipt pop-up
      setPlacedOrderInfo({
        id: `dh-${Math.floor(100000 + Math.random() * 900000)}`,
        total: grandTotal,
        name: shippingName,
        phone: shippingPhone,
        address: shippingAddress,
        city: shippingCity,
        payment: methodText
      });
    } else {
      showToast(result.error || 'Đặt hàng thất bại!', 'error');
    }
  };

  const handleCloseReceipt = () => {
    setPlacedOrderInfo(null);
    setIsCheckingOut(false);
    navigate('/profile'); // Redirect to profile page to track order
  };

  // Block Admins from checkout flow entirely
  if (currentUser?.role === 'admin') {
    return (
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ color: 'var(--color-danger)', display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <ShieldAlert size={64} className="pulse-glow" style={{ borderRadius: '50%', padding: '10px', background: 'rgba(244, 63, 94, 0.1)' }} />
        </div>
        <h2 style={{ marginBottom: '12px' }}>Không Quyền Truy Cập!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>
          Bạn đang sử dụng tài khoản <strong>Quản trị viên (Admin)</strong>. Admin chỉ có quyền quản lý kho hàng, người dùng và cập nhật đơn hàng. Admin không có giỏ hàng cá nhân và không được phép mua hàng.
        </p>
        <Link to="/" className="btn btn-primary">
          Về cửa hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className={styles.cartHeader}>
        <h2>Giỏ Hàng Của Bạn</h2>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          ({totalCartQty} linh kiện)
        </span>
      </div>

      {cart.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--bg-surface)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '8px' }}>Giỏ hàng trống</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Bạn chưa thêm linh kiện nào vào giỏ hàng.</p>
          <Link to="/" className="btn btn-primary">
            Quay lại mua sắm
          </Link>
        </div>
      ) : (
        <div className={styles.cartLayout}>
          
          {/* Left Column: Items details or checkout form */}
          <div className={styles.cartListSection}>
            {!isCheckingOut ? (
              // Items list
              cart.map(item => (
                <div key={item.product.id} className={styles.cartItem}>
                  <div className={styles.itemImage}>
                    <ProductIcon name={item.product.image} size={44} />
                  </div>
                  
                  <div className={styles.itemInfo}>
                    <div className={styles.itemName}>{item.product.name}</div>
                    <div className={styles.itemCat}>{item.product.category}</div>
                    <div style={{ marginTop: '4px' }}>
                      <span className={styles.itemPrice}>{formatVND(item.product.price)}</span>
                    </div>
                  </div>

                  <div className={styles.itemControls}>
                    <div className={styles.qtyBox}>
                      <button
                        onClick={() => handleQtyChange(item.product.id, item.quantity, -1)}
                        disabled={item.quantity <= 1}
                        className={styles.qtyBtn}
                      >
                        <Minus size={12} />
                      </button>
                      <span className={styles.qtyValue}>{item.quantity}</span>
                      <button
                        onClick={() => handleQtyChange(item.product.id, item.quantity, 1)}
                        disabled={item.quantity >= item.product.stock}
                        className={styles.qtyBtn}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button className={styles.removeBtn} onClick={() => removeFromCart(item.product.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              // Address & Shipping Checkout form
              <form onSubmit={handlePlaceOrder} className={`${styles.checkoutForm} glass`} style={{ padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={18} style={{ color: 'var(--color-primary)' }} />
                  Thông Tin Giao Hàng
                </h3>

                <div className="input-group">
                  <label htmlFor="shippingName">Họ và tên người nhận</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <User size={14} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
                    <input
                      id="shippingName"
                      type="text"
                      required
                      placeholder="Nguyễn Văn A"
                      value={shippingName}
                      onChange={e => setShippingName(e.target.value)}
                      className="input-control"
                      style={{ paddingLeft: '36px', width: '100%' }}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="shippingPhone">Số điện thoại</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Phone size={14} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
                    <input
                      id="shippingPhone"
                      type="tel"
                      required
                      placeholder="0987654321"
                      value={shippingPhone}
                      onChange={e => setShippingPhone(e.target.value)}
                      className="input-control"
                      style={{ paddingLeft: '36px', width: '100%' }}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="shippingAddress">Địa chỉ nhận hàng</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Building size={14} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
                    <input
                      id="shippingAddress"
                      type="text"
                      required
                      placeholder="Số 12, Đường số 5, Phường 2"
                      value={shippingAddress}
                      onChange={e => setShippingAddress(e.target.value)}
                      className="input-control"
                      style={{ paddingLeft: '36px', width: '100%' }}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="shippingCity">Tỉnh / Thành phố</label>
                  <select
                    id="shippingCity"
                    value={shippingCity}
                    onChange={e => setShippingCity(e.target.value)}
                    className="input-control"
                    style={{ background: 'var(--bg-base)' }}
                  >
                    <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Cần Thơ">Cần Thơ</option>
                    <option value="Bình Dương">Bình Dương</option>
                  </select>
                </div>

                <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CreditCard size={18} style={{ color: 'var(--color-primary)' }} />
                  Phương Thức Thanh Toán
                </h3>

                <div className={styles.paymentSelect}>
                  <div
                    className={`${styles.paymentOption} ${paymentMethod === 'wallet' ? styles.paymentOptionActive : ''}`}
                    onClick={() => setPaymentMethod('wallet')}
                  >
                    <CreditCard size={20} />
                    <span className={styles.paymentOptionLabel}>Ví Điện Tử</span>
                  </div>
                  
                  <div
                    className={`${styles.paymentOption} ${paymentMethod === 'cod' ? styles.paymentOptionActive : ''}`}
                    onClick={() => setPaymentMethod('cod')}
                  >
                    <ShoppingBag size={20} />
                    <span className={styles.paymentOptionLabel}>COD (Khi nhận)</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                  <button type="button" onClick={() => setIsCheckingOut(false)} className="btn btn-secondary" style={{ flexGrow: 1 }}>
                    Quay lại
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flexGrow: 2 }}>
                    Thực Hiện Đặt Hàng
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Calculations */}
          <aside className={styles.checkoutPanel}>
            <div className={styles.panelTitle}>Tóm Tắt Đơn Hàng</div>
            
            <div className={styles.summaryRow}>
              <span>Tổng tiền hàng:</span>
              <span>{formatVND(totalCartPrice)}</span>
            </div>

            <div className={styles.summaryRow}>
              <span>Phí vận chuyển:</span>
              <span>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</span>
            </div>

            {shippingFee > 0 && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-8px' }}>
                * Miễn phí giao hàng cho đơn từ 500.000 đ
              </p>
            )}

            <div className={styles.divider} />

            <div className={styles.summaryRow}>
              <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>Tổng cộng:</span>
              <span className={styles.summaryRowTotal}>{formatVND(grandTotal)}</span>
            </div>

            {!currentUser ? (
              <div className={styles.authWarning}>
                <ShieldAlert size={20} style={{ color: 'var(--color-warning)', flexShrink: 0 }} />
                <span>Bạn đang ở chế độ <strong>Khách (Guest)</strong>. Vui lòng bấm vào widget <strong>Thử Nghiệm Vai Trò</strong> ở góc dưới bên phải màn hình để chọn tài khoản khách hàng thử nghiệm trước khi tiến hành thanh toán.</span>
              </div>
            ) : currentUser.role === 'user' && paymentMethod === 'wallet' && currentUser.balance < grandTotal ? (
              <div className={styles.authWarning} style={{ borderColor: 'rgba(244, 63, 94, 0.2)', background: 'rgba(244, 63, 94, 0.05)', color: 'var(--color-danger)' }}>
                <ShieldAlert size={20} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />
                <span>Số dư Ví Điện Tử của bạn ({formatVND(currentUser.balance)}) không đủ để thanh toán đơn hàng này. Hãy đổi sang COD hoặc nạp thêm tiền trong trang <strong>Đơn Hàng Của Tôi &rarr; Hồ sơ</strong>!</span>
              </div>
            ) : null}

            {!isCheckingOut ? (
              <button
                onClick={() => setIsCheckingOut(true)}
                disabled={!currentUser}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Tiến Hành Thanh Toán
              </button>
            ) : null}
          </aside>
        </div>
      )}

      {/* Invoice Receipt Success Modal Pop-up */}
      {placedOrderInfo && (
        <div className={styles.modalOverlay}>
          <div className={styles.receiptCard}>
            <div className={styles.successIconWrapper}>
              <Award size={32} />
            </div>
            
            <h2 className={styles.receiptTitle}>Đặt Hàng Thành Công!</h2>
            <div className={styles.receiptOrderId}>MÃ ĐƠN: {placedOrderInfo.id}</div>
            
            <div className={styles.invoiceDetails}>
              <div className={styles.invoiceRow}>
                <span className={styles.invoiceTitle}>Người nhận:</span>
                <span>{placedOrderInfo.name}</span>
              </div>
              <div className={styles.invoiceRow}>
                <span className={styles.invoiceTitle}>Số điện thoại:</span>
                <span>{placedOrderInfo.phone}</span>
              </div>
              <div className={styles.invoiceRow}>
                <span className={styles.invoiceTitle}>Địa chỉ giao:</span>
                <span>{placedOrderInfo.address}, {placedOrderInfo.city}</span>
              </div>
              <div className={styles.invoiceRow}>
                <span className={styles.invoiceTitle}>Thanh toán:</span>
                <span>{placedOrderInfo.payment}</span>
              </div>
              
              <div className={styles.invoiceDivider} />
              
              <div className={styles.invoiceRow} style={{ fontSize: '1rem', fontWeight: 'bold' }}>
                <span style={{ color: 'var(--text-primary)' }}>Tổng cộng thanh toán:</span>
                <span style={{ color: 'var(--color-primary)' }}>{formatVND(placedOrderInfo.total)}</span>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '20px', lineHeight: '1.4' }}>
              Hóa đơn của bạn đã được in và lưu vào lịch sử hệ thống. Bạn có thể theo dõi tiến độ giao nhận trong trang quản lý cá nhân.
            </p>

            <button onClick={handleCloseReceipt} className="btn btn-primary" style={{ width: '100%' }}>
              <FileText size={16} style={{ marginRight: '6px' }} />
              Xem Đơn Hàng Của Tôi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
