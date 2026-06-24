import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import type { OrderStatus } from '../../types/store';
import { formatVND } from '../../components/Layout/Layout';
import { Search, Filter } from 'lucide-react';
import { showToast } from '../../components/UI/Toast';
import styles from './Orders.module.css';

export const AdminOrders: React.FC = () => {
  const { orders, updateOrderStatus } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter list
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            o.userName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || o.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    updateOrderStatus(orderId, newStatus);
    showToast(`Đã cập nhật trạng thái đơn hàng ${orderId} thành "${newStatus.toUpperCase()}"`, 'success');
  };

  const getStatusSelectStyle = (status: string) => {
    switch (status) {
      case 'pending':
        return styles.statusSelectPending;
      case 'processing':
        return styles.statusSelectProcessing;
      case 'shipped':
        return styles.statusSelectShipped;
      case 'completed':
        return styles.statusSelectCompleted;
      case 'cancelled':
        return styles.statusSelectCancelled;
      default:
        return '';
    }
  };

  return (
    <div className="slide-up">
      {/* Search & Filter row */}
      <div className={styles.headerRow}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Tìm theo Mã đơn / Khách hàng..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={`${styles.searchInput} input-control`}
          />
        </div>

        <div className={styles.filtersCol}>
          <Filter size={14} style={{ color: 'var(--text-secondary)' }} />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="input-control"
            style={{ fontSize: '0.8rem', background: 'var(--bg-surface)' }}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ duyệt (Pending)</option>
            <option value="processing">Chuẩn bị (Processing)</option>
            <option value="shipped">Đang giao (Shipped)</option>
            <option value="completed">Hoàn thành (Completed)</option>
            <option value="cancelled">Đã hủy (Cancelled)</option>
          </select>
        </div>
      </div>

      {/* Orders table list */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: '100px' }}>Mã Đơn</th>
              <th>Khách Hàng</th>
              <th>Ngày Đặt</th>
              <th>Chi Tiết Linh Kiện</th>
              <th>Thông Tin Giao Nhận</th>
              <th>Tổng Cộng</th>
              <th style={{ width: '150px' }}>Trạng Thái / Cập Nhật</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(o => (
              <tr key={o.id}>
                <td style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                  {o.id}
                </td>
                <td style={{ fontWeight: '600' }}>{o.userName}</td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{o.date}</td>
                <td>
                  <div className={styles.itemsSummary}>
                    {o.items.map(item => (
                      <div key={item.product.id} className={styles.itemBullet}>
                        <span style={{ fontSize: '0.75rem', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          • {item.product.name}
                        </span>
                        <span style={{ fontWeight: 'bold' }}>x{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </td>
                <td>
                  <div className={styles.shippingBlock}>
                    <strong>{o.shippingAddress.name}</strong> ({o.shippingAddress.phone}) <br />
                    {o.shippingAddress.address}, {o.shippingAddress.city} <br />
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)' }}>{o.paymentMethod}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--color-primary)', fontWeight: '700' }}>
                  {formatVND(o.total)}
                </td>
                <td>
                  <select
                    value={o.status}
                    onChange={e => handleStatusChange(o.id, e.target.value as OrderStatus)}
                    className={`${styles.statusSelect} ${getStatusSelectStyle(o.status)}`}
                  >
                    <option value="pending">Chờ duyệt</option>
                    <option value="processing">Chuẩn bị</option>
                    <option value="shipped">Đang giao</option>
                    <option value="completed">Hoàn thành</option>
                    <option value="cancelled">Hủy đơn</option>
                  </select>
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Không có đơn hàng nào được ghi nhận.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
