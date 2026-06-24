import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { formatVND } from '../../components/Layout/Layout';
import { Shield, TrendingUp, Cpu, Users, FileText, AlertCircle } from 'lucide-react';
import styles from './Dashboard.module.css';

// Import sub-views
import { AdminProducts } from './Products';
import { AdminUsers } from './Users';
import { AdminOrders } from './Orders';

export const AdminDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { products, orders } = useStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'users' | 'orders'>('dashboard');

  // Verify Admin role
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ color: 'var(--color-danger)', display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <AlertCircle size={64} className="pulse-glow" style={{ borderRadius: '50%', padding: '10px', background: 'rgba(244, 63, 94, 0.1)' }} />
        </div>
        <h2>Từ Chối Truy Cập!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Bạn cần đăng nhập bằng tài khoản <strong>Quản trị viên (Admin)</strong> để truy cập trang này. Vui lòng sử dụng Widget Thử Nghiệm ở góc dưới bên phải.
        </p>
      </div>
    );
  }

  // Dashboard calculations
  const totalSales = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
  const activeOrdersCount = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length;

  const renderDashboardOverview = () => {
    // Generate simulated monthly data for chart
    const chartData = [
      { month: 'T2', sales: 4200000 },
      { month: 'T3', sales: 5800000 },
      { month: 'T4', sales: 3100000 },
      { month: 'T5', sales: 7200000 },
      { month: 'T6', sales: totalSales || 4500000 }
    ];

    const maxSales = Math.max(...chartData.map(d => d.sales));

    // Category distribution counts
    const categoryCounts: Record<string, number> = {};
    products.forEach(p => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });

    return (
      <div className={`${styles.mainContent} slide-up`}>
        {/* Stats grid Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}>
              <TrendingUp size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statVal}>{formatVND(totalSales)}</span>
              <span className={styles.statLabel}>Doanh Thu Thuần</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ color: '#00e5ff', background: 'rgba(0, 229, 255, 0.1)' }}>
              <Cpu size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statVal}>{products.length}</span>
              <span className={styles.statLabel}>Linh Kiện Kho</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ color: '#a855f7', background: 'rgba(168, 85, 247, 0.1)' }}>
              <Users size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statVal}>4</span> {/* Mock users count */}
              <span className={styles.statLabel}>Người Dùng</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' }}>
              <FileText size={24} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statVal}>{activeOrdersCount}</span>
              <span className={styles.statLabel}>Đơn Đang Xử Lý</span>
            </div>
          </div>
        </div>

        {/* Dynamic Charts Section */}
        <div className={styles.chartsSection}>
          
          {/* Revenue Bar Chart (Pure SVG) */}
          <div className={styles.chartCard}>
            <div className={styles.chartTitle}>
              <TrendingUp size={16} style={{ color: 'var(--color-primary)' }} />
              <span>Biểu Đồ Doanh Thu Gần Đây</span>
            </div>
            
            <div className={styles.svgChartContainer}>
              <svg width="100%" height="200" viewBox="0 0 350 200" preserveAspectRatio="none">
                {/* Horizontal gridlines */}
                <line x1="20" y1="20" x2="330" y2="20" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <line x1="20" y1="70" x2="330" y2="70" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <line x1="20" y1="120" x2="330" y2="120" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <line x1="20" y1="160" x2="330" y2="160" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />

                {/* Bars */}
                {chartData.map((d, index) => {
                  const barHeight = (d.sales / maxSales) * 120;
                  const x = 35 + index * 60;
                  const y = 160 - barHeight;

                  return (
                    <g key={d.month}>
                      <defs>
                        <linearGradient id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-primary)" />
                          <stop offset="100%" stopColor="var(--color-secondary)" />
                        </linearGradient>
                      </defs>
                      {/* Interactive Bar */}
                      <rect
                        x={x}
                        y={y}
                        width="30"
                        height={barHeight}
                        rx="3"
                        fill={`url(#gradient-${index})`}
                        style={{ transition: 'all 0.5s ease' }}
                      />
                      {/* Price tag label */}
                      <text x={x + 15} y={y - 6} fill="var(--text-secondary)" fontSize="8" textAnchor="middle">
                        {(d.sales / 1000000).toFixed(1)}M
                      </text>
                      {/* Month label */}
                      <text x={x + 15} y={178} fill="var(--text-muted)" fontSize="9" fontWeight="bold" textAnchor="middle">
                        {d.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Categories Progress list (Donut mock) */}
          <div className={styles.chartCard}>
            <div className={styles.chartTitle}>
              <Cpu size={16} style={{ color: 'var(--color-primary)' }} />
              <span>Phân Phối Linh Kiện</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {Object.entries(categoryCounts).map(([category, count]) => {
                const percentage = Math.round((count / products.length) * 100);
                return (
                  <div key={category} style={{ fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--text-secondary)' }}>
                      <span style={{ fontWeight: '500' }}>{category}</span>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>
                        {count} món ({percentage}%)
                      </span>
                    </div>
                    {/* Glowing Accent Progress Bar */}
                    <div style={{ height: '8px', background: 'var(--bg-base)', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                      <div style={{ height: '100%', width: `${percentage}%`, background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%)', borderRadius: '4px', boxShadow: '0 0 8px rgba(0, 229, 255, 0.4)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Recent Orders Overview widget */}
        <div className={styles.activityPanel}>
          <div className={styles.chartTitle} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <FileText size={16} style={{ color: 'var(--color-primary)' }} />
            <span>Mục Đơn Hàng Gần Đây</span>
          </div>

          <div className={styles.activityList}>
            {orders.slice(0, 4).map(o => (
              <div key={o.id} className={styles.activityItem}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--color-primary)' }}>{o.id}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    Khách: <strong>{o.userName}</strong> | {o.items.length} món
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontWeight: 'bold' }}>{formatVND(o.total)}</span>
                  <span className={`badge ${
                    o.status === 'pending' ? 'badge-warning' :
                    o.status === 'processing' ? 'badge-info' :
                    o.status === 'shipped' || o.status === 'completed' ? 'badge-success' : 'badge-danger'
                  }`} style={{ fontSize: '0.65rem' }}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '16px' }}>
                Chưa có hoạt động mua bán nào xảy ra.
              </div>
            )}
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className={`${styles.adminContainer} fade-in`}>
      {/* Sidebar Control Panel */}
      <aside className={styles.sidebar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontWeight: 'bold', padding: '8px 16px 16px', borderBottom: '1px solid var(--border-color)', marginBottom: '10px' }}>
          <Shield size={16} />
          <span className="font-display">QUẢN TRỊ VIÊN</span>
        </div>

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`${styles.menuItem} ${activeTab === 'dashboard' ? styles.menuItemActive : ''}`}
        >
          <TrendingUp size={16} />
          <span>Tổng quan</span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`${styles.menuItem} ${activeTab === 'products' ? styles.menuItemActive : ''}`}
        >
          <Cpu size={16} />
          <span>Quản lý sản phẩm</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`${styles.menuItem} ${activeTab === 'users' ? styles.menuItemActive : ''}`}
        >
          <Users size={16} />
          <span>Quản lý người dùng</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`${styles.menuItem} ${activeTab === 'orders' ? styles.menuItemActive : ''}`}
        >
          <FileText size={16} />
          <span>Quản lý đơn hàng</span>
          {pendingOrdersCount > 0 && (
            <span className="badge badge-warning" style={{ marginLeft: 'auto', padding: '2px 6px', fontSize: '0.65rem' }}>
              {pendingOrdersCount}
            </span>
          )}
        </button>
      </aside>

      {/* Main Panel views toggle */}
      <div style={{ flexGrow: 1 }}>
        {activeTab === 'dashboard' && renderDashboardOverview()}
        {activeTab === 'products' && <AdminProducts />}
        {activeTab === 'users' && <AdminUsers />}
        {activeTab === 'orders' && <AdminOrders />}
      </div>
    </div>
  );
};
