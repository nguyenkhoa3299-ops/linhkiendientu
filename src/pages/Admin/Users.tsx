import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { User, UserRole } from '../../types/store';
import { formatVND } from '../../components/Layout/Layout';
import { Search, Check, Ban } from 'lucide-react';
import { showToast } from '../../components/UI/Toast';
import styles from './Users.module.css';

export const AdminUsers: React.FC = () => {
  const { users, currentUser, updateUserStatus, updateUserRole } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter list
  const filteredUsers = useMemo(() => {
    return users.filter(u =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  const handleStatusToggle = (user: User) => {
    // Safety guard: prevent self-blocking
    if (currentUser && user.id === currentUser.id) {
      showToast('Bạn không thể tự vô hiệu hóa tài khoản của chính mình!', 'error');
      return;
    }

    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    updateUserStatus(user.id, nextStatus);
    showToast(
      `Đã ${nextStatus === 'suspended' ? 'vô hiệu hóa' : 'kích hoạt lại'} tài khoản ${user.name}`,
      nextStatus === 'suspended' ? 'warning' : 'success'
    );
  };

  const handleRoleChange = (user: User, newRole: UserRole) => {
    // Safety guard: prevent self demotion
    if (currentUser && user.id === currentUser.id) {
      showToast('Bạn không thể tự thay đổi quyền hạn quản trị của chính mình!', 'error');
      return;
    }

    updateUserRole(user.id, newRole);
    showToast(
      `Đã chuyển vai trò tài khoản ${user.name} thành ${newRole === 'admin' ? 'Quản Trị Viên' : 'Khách Hàng'}`,
      'success'
    );
  };

  return (
    <div className="slide-up">
      {/* Search Bar */}
      <div className={styles.headerRow}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Tìm theo tên/email..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={`${styles.searchInput} input-control`}
          />
        </div>
      </div>

      {/* Users table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: '40px' }}>Chữ</th>
              <th>Họ và Tên</th>
              <th>Email</th>
              <th>Vai Trò</th>
              <th>Ngày Tham Gia</th>
              <th>Số Dư Ví</th>
              <th>Trạng Thái</th>
              <th>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(u => {
              const isSelf = currentUser?.id === u.id;
              return (
                <tr key={u.id}>
                  <td>
                    <div className={`${styles.avatarCol} ${u.role === 'admin' ? styles.adminAvatarCol : ''}`}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                  </td>
                  <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                    {u.name} {isSelf && <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>(Bạn)</span>}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={e => handleRoleChange(u, e.target.value as UserRole)}
                      disabled={isSelf}
                      className={styles.actionSelect}
                    >
                      <option value="user">Khách hàng</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{u.dateRegistered}</td>
                  <td style={{ fontWeight: '600', color: u.role === 'user' ? 'var(--color-success)' : 'var(--text-muted)' }}>
                    {u.role === 'user' ? formatVND(u.balance) : 'Không có'}
                  </td>
                  <td>
                    {u.status === 'active' ? (
                      <span className="badge badge-success">Đang hoạt động</span>
                    ) : (
                      <span className="badge badge-danger">Đã khóa</span>
                    )}
                  </td>
                  <td>
                    <div className={styles.actionBtns}>
                      {u.status === 'active' ? (
                        <button
                          onClick={() => handleStatusToggle(u)}
                          disabled={isSelf}
                          className={`${styles.toggleStatusBtn} ${styles.suspendBtn}`}
                        >
                          <Ban size={12} style={{ marginRight: '4px', display: 'inline' }} />
                          Khóa acc
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusToggle(u)}
                          disabled={isSelf}
                          className={`${styles.toggleStatusBtn} ${styles.activateBtn}`}
                        >
                          <Check size={12} style={{ marginRight: '4px', display: 'inline' }} />
                          Mở khóa
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Không tìm thấy người dùng phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
