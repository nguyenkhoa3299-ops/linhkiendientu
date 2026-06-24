import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, User as UserIcon, Settings, LogOut, ChevronUp, ChevronDown } from 'lucide-react';
import styles from './MockAuthWidget.module.css';
import { showToast } from '../UI/Toast';

export const MockAuthWidget: React.FC = () => {
  const { currentUser, login, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwitch = (email: string, role: 'user' | 'admin') => {
    const success = login(email, role);
    if (success) {
      showToast(`Đăng nhập thành công với vai trò ${role === 'admin' ? 'Quản Trị Viên' : 'Khách Hàng'}`, 'success');
    } else {
      showToast('Tài khoản đã bị vô hiệu hóa!', 'error');
    }
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    showToast('Đã đăng xuất tài khoản', 'info');
    setIsOpen(false);
  };

  const getRoleBadge = () => {
    if (!currentUser) return { label: 'Chưa Đăng Nhập', indicatorClass: styles.glowIndicator };
    if (currentUser.role === 'admin') {
      return { label: 'Quản trị viên', indicatorClass: styles.glowIndicatorAdmin, icon: <Shield size={14} /> };
    }
    return { label: currentUser.name, indicatorClass: styles.glowIndicatorUser, icon: <UserIcon size={14} /> };
  };

  const currentRoleInfo = getRoleBadge();

  return (
    <div className={styles.widgetContainer} ref={widgetRef}>
      {isOpen && (
        <div className={styles.popover}>
          <div className={styles.popoverHeader}>
            <Settings size={14} />
            <span>Thử Nghiệm Vai Trò (.mockauth)</span>
          </div>
          <p className={styles.popoverInfo}>
            Nhấn vào các nút bên dưới để chuyển đổi nhanh giữa các tài khoản thử nghiệm hệ thống.
          </p>

          <div className={styles.roleList}>
            <button
              onClick={() => handleSwitch('user@example.com', 'user')}
              className={`${styles.roleItem} ${currentUser?.email === 'user@example.com' ? styles.roleItemActive : ''}`}
            >
              <div className={styles.roleName}>
                <UserIcon size={14} style={{ color: '#10b981' }} />
                <span>Nguyễn Văn A (User 1)</span>
              </div>
              <div className={styles.roleMeta}>Có ví nạp tiền, giỏ hàng, đặt hàng</div>
            </button>

            <button
              onClick={() => handleSwitch('user2@example.com', 'user')}
              className={`${styles.roleItem} ${currentUser?.email === 'user2@example.com' ? styles.roleItemActive : ''}`}
            >
              <div className={styles.roleName}>
                <UserIcon size={14} style={{ color: '#10b981' }} />
                <span>Trần Thị B (User 2)</span>
              </div>
              <div className={styles.roleMeta}>Có ví nạp tiền, giỏ hàng, đặt hàng</div>
            </button>

            <button
              onClick={() => handleSwitch('admin@example.com', 'admin')}
              className={`${styles.roleItem} ${currentUser?.email === 'admin@example.com' ? styles.roleItemActive : ''}`}
            >
              <div className={styles.roleName}>
                <Shield size={14} style={{ color: '#00e5ff' }} />
                <span>Lê Minh Admin (Admin)</span>
              </div>
              <div className={styles.roleMeta}>Quản lý SP, đơn hàng, khách hàng. Không được mua hàng.</div>
            </button>
          </div>

          {currentUser && (
            <button onClick={handleLogout} className={styles.logoutBtn}>
              <LogOut size={12} style={{ marginRight: '4px', display: 'inline' }} />
              Đăng xuất (Trở về Khách)
            </button>
          )}
        </div>
      )}

      <button className={styles.triggerBtn} onClick={() => setIsOpen(!isOpen)}>
        <div className={`${styles.glowIndicator} ${currentRoleInfo.indicatorClass}`} />
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {currentRoleInfo.icon}
          {currentRoleInfo.label}
        </span>
        {isOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </button>
    </div>
  );
};
