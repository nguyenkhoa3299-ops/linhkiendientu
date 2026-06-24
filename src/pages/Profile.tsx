import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatVND } from '../components/Layout/Layout';
import { ProductIcon } from '../components/ProductCard/ProductIcon';
import { showToast } from '../components/UI/Toast';
import {
  CreditCard,
  History,
  Package,
  Truck,
  Award,
  XCircle,
  Clock,
  User as UserIcon,
  Shield,
  ShoppingBag,
  TrendingUp,
  MapPin,
  Smartphone,
  Info
} from 'lucide-react';
import styles from './Profile.module.css';

export const Profile: React.FC = () => {
  const { currentUser, deposit } = useAuth();
  const { orders } = useStore();

  const [depositAmount, setDepositAmount] = useState<string>('500000');
  const [selectedPreset, setSelectedPreset] = useState<number>(500000);

  // Filter orders for the logged-in user
  const myOrders = useMemo(() => {
    return orders.filter(o => o.userId === currentUser?.id);
  }, [orders, currentUser]);

  // Calculations for stats
  const stats = useMemo(() => {
    const totalSpent = myOrders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);

    const activeOrders = myOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;

    return { totalSpent, activeOrders };
  }, [myOrders]);

  const handlePresetSelect = (amount: number) => {
    setSelectedPreset(amount);
    setDepositAmount(amount.toString());
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('Số tiền nạp không hợp lệ', 'error');
      return;
    }

    deposit(amount);
    showToast(`Đã nạp thành công ${formatVND(amount)} vào tài khoản`, 'success');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-warning">Chờ duyệt</span>;
      case 'processing':
        return <span className="badge badge-info">Chuẩn bị</span>;
      case 'shipped':
        return <span className="badge badge-success">Đang giao</span>;
      case 'completed':
        return <span className="badge badge-success">Đã giao</span>;
      case 'cancelled':
        return <span className="badge badge-danger">Đã hủy</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const renderTimeline = (status: string) => {
    if (status === 'cancelled') {
      return (
        <div style={{ padding: '12px 16px', background: 'rgba(244, 63, 94, 0.04)', border: '1px solid rgba(244, 63, 94, 0.12)', borderRadius: '8px', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: '500', margin: '0 24px 24px' }}>
          <XCircle size={14} />
          <span>Đơn hàng đã bị hủy. Hoàn trả tiền vào ví sẽ được xử lý nếu thanh toán trước đó thành công.</span>
        </div>
      );
    }

    const steps = [
      { key: 'pending', label: 'Đặt hàng', icon: <Clock size={12} /> },
      { key: 'processing', label: 'Chuẩn bị', icon: <Package size={12} /> },
      { key: 'shipped', label: 'Đang giao', icon: <Truck size={12} /> },
      { key: 'completed', label: 'Đã nhận', icon: <Award size={12} /> }
    ];

    const getStepState = (stepKey: string) => {
      const orderStates = ['pending', 'processing', 'shipped', 'completed'];
      const currentIndex = orderStates.indexOf(status);
      const stepIndex = orderStates.indexOf(stepKey);

      if (stepIndex === currentIndex) return styles.timelineStepCurrent;
      if (stepIndex < currentIndex) return styles.timelineStepActive;
      return '';
    };

    const getProgressWidth = () => {
      if (status === 'pending') return '0%';
      if (status === 'processing') return '33.33%';
      if (status === 'shipped') return '66.66%';
      if (status === 'completed') return '100%';
      return '0%';
    };

    return (
      <div className={styles.timelineContainer}>
        <div className={styles.timeline}>
          <div className={styles.timelineProgress} style={{ width: getProgressWidth() }} />
          {steps.map(step => (
            <div key={step.key} className={`${styles.timelineStep} ${getStepState(step.key)}`}>
              <div className={styles.timelineDot}>
                {step.icon}
              </div>
              <span className={styles.timelineText}>{step.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Block Guest Mode
  if (!currentUser) {
    return (
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center', padding: '80px 20px' }}>
        <div style={{ color: 'var(--color-primary)', display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <Shield size={64} className="pulse-glow" style={{ borderRadius: '50%', padding: '10px', background: 'var(--color-primary-glow)' }} />
        </div>
        <h2 style={{ marginBottom: '12px' }}>Yêu Cầu Đăng Nhập</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>
          Bạn đang duyệt web ở chế độ Khách. Vui lòng bấm vào widget <strong>Thử Nghiệm Vai Trò</strong> ở góc dưới bên phải màn hình để chọn tài khoản <strong>User</strong> hoặc <strong>Admin</strong>.
        </p>
      </div>
    );
  }

  // Block Admin Mode (Admin has a dedicated view, profile is only for user shopping history)
  if (currentUser.role === 'admin') {
    return (
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ color: 'var(--color-secondary)', display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <Shield size={64} style={{ borderRadius: '50%', padding: '10px', background: 'rgba(168, 85, 247, 0.15)' }} />
        </div>
        <h2 style={{ marginBottom: '12px' }}>Hồ Sơ Quản Trị Viên</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>
          Tài khoản của bạn là <strong>Quản trị viên (Admin)</strong>. Trực tiếp thực hiện các nghiệp vụ quản lý kho linh kiện, kiểm soát tài khoản và cập nhật trạng thái giao nhận. Admin không có ví tiền mua hàng.
        </p>
        <button onClick={() => window.location.pathname = '/admin'} className="btn btn-primary" style={{ background: 'var(--color-secondary)', borderColor: 'var(--color-secondary)' }}>
          Truy cập Trang Quản Trị
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in">
      
      {/* 1. Welcome Banner Header */}
      <section className={styles.welcomeBanner}>
        <h1 className={styles.welcomeTitle}>
          <UserIcon size={24} style={{ color: 'var(--color-primary)' }} />
          <span>Xin chào, {currentUser.name}!</span>
        </h1>
        <p className={styles.welcomeSubtitle}>
          Theo dõi chi tiết số dư tài khoản, nạp tiền nhanh và cập nhật tình trạng giao nhận đơn hàng linh kiện của bạn.
        </p>
      </section>

      {/* 2. Top Grid Panel (3 Cards: User, Wallet, Stats) */}
      <div className={styles.dashboardGrid}>
        
        {/* Card 1: User Profile Details */}
        <div className={styles.dashboardCard}>
          <h3 className={styles.cardHeaderTitle}>
            <UserIcon size={14} />
            Hồ Sơ Cá Nhân
          </h3>
          <div className={styles.avatarSection}>
            <div className={styles.avatarRing}>
              <div className={styles.avatarInner}>
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className={styles.nameText}>{currentUser.name}</div>
            <div className={styles.emailText}>{currentUser.email}</div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <span className="badge badge-info" style={{ textTransform: 'uppercase', fontSize: '0.65rem' }}>
                Vai trò: {currentUser.role}
              </span>
              <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                Active
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: E-Wallet Virtual Credit Card */}
        <div className={styles.dashboardCard} style={{ gridColumn: 'span 1' }}>
          <h3 className={styles.cardHeaderTitle}>
            <CreditCard size={14} />
            Ví Điện Tử & Nạp Tiền
          </h3>
          
          {/* Credit Card Graphics */}
          <div className={styles.virtualCard}>
            <div className={styles.cardHeaderRow}>
              <span className={styles.cardBrand}>CIRCUIT PAY</span>
              <div className={styles.cardChip} />
            </div>
            
            <div className={styles.cardBalanceRow}>
              <span className={styles.balanceLabel}>Số Dư khả dụng</span>
              <span className={styles.balanceAmount}>{formatVND(currentUser.balance)}</span>
            </div>

            <div className={styles.cardFooterRow}>
              <span className={styles.cardHolderName}>{currentUser.name}</span>
              <span className={styles.cardNumberMask}>**** **** **** 2026</span>
            </div>
          </div>

          {/* Quick presets & input */}
          <form onSubmit={handleDepositSubmit} className={styles.walletControls}>
            <div className={styles.presetGrid}>
              {[100000, 500000, 1000000, 2000000].map(amount => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handlePresetSelect(amount)}
                  className={`${styles.presetBtn} ${selectedPreset === amount ? styles.presetBtnActive : ''}`}
                >
                  +{formatVND(amount).replace('₫', '').trim()}
                </button>
              ))}
            </div>

            <div className={styles.customInputRow}>
              <input
                type="number"
                min="10000"
                step="10000"
                required
                placeholder="Số tiền khác..."
                value={depositAmount}
                onChange={e => {
                  setDepositAmount(e.target.value);
                  setSelectedPreset(0);
                }}
                className={`${styles.customInput} input-control`}
              />
              <button type="submit" className={`${styles.depositBtn} btn btn-primary btn-sm`}>
                Nạp tiền
              </button>
            </div>
          </form>
        </div>

        {/* Card 3: Shopping Tally Analytics */}
        <div className={styles.dashboardCard}>
          <h3 className={styles.cardHeaderTitle}>
            <TrendingUp size={14} />
            Thống Kê Mua Sắm
          </h3>
          <div className={styles.statsList}>
            <div className={styles.statItem}>
              <div className={styles.statIconWrapper} style={{ color: 'var(--color-primary)', background: 'var(--color-primary-glow)' }}>
                <ShoppingBag size={20} />
              </div>
              <div className={styles.statTextCol}>
                <span className={styles.statValText}>{myOrders.length} đơn</span>
                <span className={styles.statLabelText}>Tổng Đơn Hàng</span>
              </div>
            </div>

            <div className={styles.statItem}>
              <div className={styles.statIconWrapper} style={{ color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.1)' }}>
                <CreditCard size={20} />
              </div>
              <div className={styles.statTextCol}>
                <span className={styles.statValText}>{formatVND(stats.totalSpent)}</span>
                <span className={styles.statLabelText}>Đã Chi Tiêu</span>
              </div>
            </div>

            <div className={styles.statItem}>
              <div className={styles.statIconWrapper} style={{ color: 'var(--color-warning)', background: 'rgba(245, 158, 11, 0.1)' }}>
                <Package size={20} />
              </div>
              <div className={styles.statTextCol}>
                <span className={styles.statValText}>{stats.activeOrders} đơn</span>
                <span className={styles.statLabelText}>Đơn Đang Giao</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3. Lower Full-Width Order Tracking History */}
      <section className={styles.ordersSection}>
        <div className={styles.ordersSectionHeader}>
          <History size={18} style={{ color: 'var(--color-primary)' }} />
          <h2>Lịch Sử Đơn Hàng Của Tôi</h2>
        </div>

        {myOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-secondary)' }}>
            <Package size={40} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
            <p style={{ fontSize: '0.95rem' }}>Bạn chưa đặt đơn hàng nào.</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Hãy chọn linh kiện và thanh toán giỏ hàng của bạn.</p>
          </div>
        ) : (
          <div className={styles.ordersList}>
            {myOrders.map(order => (
              <div key={order.id} className={styles.orderCard}>
                
                {/* Accordion/Card header with metadata */}
                <div className={styles.orderHeader}>
                  <div className={styles.orderMetaBlock}>
                    <span className={styles.orderMetaLabel}>Mã Đơn Hàng</span>
                    <span className={styles.orderMetaVal} style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>{order.id}</span>
                  </div>

                  <div className={styles.orderMetaBlock}>
                    <span className={styles.orderMetaLabel}>Ngày Đặt Mua</span>
                    <span className={styles.orderMetaVal}>{order.date}</span>
                  </div>

                  <div className={styles.orderMetaBlock}>
                    <span className={styles.orderMetaLabel}>Tổng Thanh Toán</span>
                    <span className={styles.orderMetaVal} style={{ color: 'var(--color-primary)' }}>{formatVND(order.total)}</span>
                  </div>

                  <div className={styles.orderMetaBlock}>
                    <span className={styles.orderMetaLabel}>Trạng Thái Đơn</span>
                    {getStatusBadge(order.status)}
                  </div>
                </div>

                {/* Items & Shipping row */}
                <div className={styles.orderContentRow}>
                  {/* Left: Ordered Items List */}
                  <div className={styles.itemsList}>
                    {order.items.map(item => (
                      <div key={item.product.id} className={styles.itemRow}>
                        <div className={styles.itemImg}>
                          <ProductIcon name={item.product.image} size={28} />
                        </div>
                        <div className={styles.itemInfo}>
                          <div className={styles.itemName}>{item.product.name}</div>
                          <div className={styles.itemMeta}>
                            {formatVND(item.product.price)} x {item.quantity}
                          </div>
                        </div>
                        <span className={styles.itemTotal}>
                          {formatVND(item.product.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Right: Shipping details card */}
                  <div className={styles.shippingBlock}>
                    <div className={styles.shippingBlockTitle}>Địa Chỉ Giao Nhận</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <UserIcon size={12} style={{ color: 'var(--text-muted)' }} />
                      <span>{order.shippingAddress.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <Smartphone size={12} style={{ color: 'var(--text-muted)' }} />
                      <span>{order.shippingAddress.phone}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginBottom: '4px' }}>
                      <MapPin size={12} style={{ color: 'var(--text-muted)', marginTop: '2px' }} />
                      <span>{order.shippingAddress.address}, {order.shippingAddress.city}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                      <Info size={12} style={{ color: 'var(--color-primary)' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>{order.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                {/* Visual Progress Timeline tracking */}
                {renderTimeline(order.status)}

              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};
