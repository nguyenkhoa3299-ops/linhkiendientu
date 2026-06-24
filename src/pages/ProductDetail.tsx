import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { ProductIcon } from '../components/ProductCard/ProductIcon';
import { formatVND } from '../components/Layout/Layout';
import { showToast } from '../components/UI/Toast';
import { ChevronLeft, Plus, Minus, ShoppingCart, Star, ShieldAlert, Award, Calendar } from 'lucide-react';
import styles from './ProductDetail.module.css';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addToCart } = useStore();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);

  // Find product
  const product = useMemo(() => {
    return products.find(p => p.id === id);
  }, [products, id]);

  // Simulated Reviews
  const reviews = useMemo(() => {
    return [
      {
        id: 'r-1',
        reviewer: 'Lê Văn T.',
        rating: 5,
        date: '2026-05-10',
        comment: 'Sản phẩm chạy rất ổn định, đóng gói kỹ càng. Linh kiện đúng như hình mô tả. Sẽ tiếp tục ủng hộ shop lâu dài!'
      },
      {
        id: 'r-2',
        reviewer: 'Nguyễn Thị H.',
        rating: 4,
        date: '2026-06-01',
        comment: 'Giao hàng nhanh, cảm biến nhạy, đo đạc thông số nhiệt độ phòng cực kỳ chuẩn xác. Hướng dẫn sử dụng trực quan.'
      },
      {
        id: 'r-3',
        reviewer: 'Trần Minh K.',
        rating: 5,
        date: '2026-06-18',
        comment: 'Mạch nạp ESP32 chạy vèo vèo, kết nối wifi cực mạnh. Rất đáng tiền trong phân khúc linh kiện giá rẻ.'
      }
    ];
  }, []);

  if (!product) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2 style={{ marginBottom: '16px' }}>Không Tìm Thấy Linh Kiện!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Sản phẩm bạn đang tìm kiếm có thể đã bị xóa hoặc không tồn tại trong hệ thống.</p>
        <Link to="/" className="btn btn-primary">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (currentUser?.role === 'admin') {
      showToast('Admin không được phép mua hàng!', 'error');
      return;
    }
    addToCart(product, quantity);
    showToast(`Đã thêm ${quantity} sản phẩm vào giỏ hàng`, 'success');
  };

  const handleQtyChange = (val: number) => {
    const newVal = Math.max(1, Math.min(val, product.stock));
    setQuantity(newVal);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const floor = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<Star key={i} size={14} fill="#fbbf24" stroke="#fbbf24" />);
      } else {
        stars.push(<Star key={i} size={14} stroke="#cbd5e1" />);
      }
    }
    return stars;
  };

  const isOutOfStock = product.stock <= 0;
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="slide-up">
      {/* 2-Column Detail Layout */}
      <div className={styles.layout}>
        
        {/* Left Side: Product Illustration Image */}
        <div className={styles.imageSection}>
          <button onClick={() => navigate(-1)} className={styles.backBtn}>
            <ChevronLeft size={16} />
            <span>Quay lại</span>
          </button>
          
          <ProductIcon name={product.image} size={140} className="pulse-glow" />
        </div>

        {/* Right Side: Product Details & Purchase controls */}
        <div className={styles.detailsSection}>
          <span className={styles.category}>{product.category}</span>
          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.ratingRow}>
            <div className={styles.stars}>{renderStars(product.rating)}</div>
            <span>{product.rating} / 5.0 ({product.reviewsCount} đánh giá khách hàng)</span>
          </div>

          <div className={styles.priceBlock}>
            <span className={styles.priceLabel}>Giá Bán Lẻ:</span>
            <span className={styles.price}>{formatVND(product.price)}</span>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            {product.description}
          </p>

          <div className={styles.metaInfo}>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Trạng thái:</span>
              <span>
                {isOutOfStock ? (
                  <span className="badge badge-danger">Tạm Hết hàng</span>
                ) : product.stock <= 5 ? (
                  <span className="badge badge-warning">Chỉ còn lại {product.stock} chiếc trong kho</span>
                ) : (
                  <span className="badge badge-success">Sẵn sàng giao hàng (Còn {product.stock} chiếc)</span>
                )}
              </span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Mã định danh:</span>
              <span style={{ fontFamily: 'monospace' }}>{product.id}</span>
            </div>
          </div>

          {/* Add to Cart Actions */}
          <div className={styles.cartActions}>
            {isAdmin ? (
              <div className={styles.adminNotice}>
                <ShieldAlert size={16} />
                <span>Bạn đang đăng nhập bằng tài khoản <strong>Admin</strong>. Hệ thống cấm tài khoản quản trị mua sắm hoặc nạp tiền ví.</span>
              </div>
            ) : (
              <>
                <div className={styles.qtySelector}>
                  <button
                    onClick={() => handleQtyChange(quantity - 1)}
                    disabled={isOutOfStock || quantity <= 1}
                    className={styles.qtyBtn}
                  >
                    <Minus size={14} />
                  </button>
                  <span className={styles.qtyValue}>{quantity}</span>
                  <button
                    onClick={() => handleQtyChange(quantity + 1)}
                    disabled={isOutOfStock || quantity >= product.stock}
                    className={styles.qtyBtn}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`${styles.addBtn} btn btn-primary`}
                >
                  <ShoppingCart size={16} />
                  <span>{isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Specifications Table Panel */}
      <section className={styles.specsSection}>
        <h3>Thông số kỹ thuật</h3>
        <div className="table-container">
          <table className={styles.specsTable}>
            <thead>
              <tr>
                <th style={{ width: '40%' }}>Thông Số</th>
                <th>Giá Trị Chi Tiết</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(product.specifications).map(([key, value]) => (
                <tr key={key}>
                  <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{key}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className={styles.reviewsSection}>
        <h3>Đánh giá khách hàng ({product.reviewsCount})</h3>
        <div className={styles.reviewsList}>
          {reviews.map(rev => (
            <div key={rev.id} className={styles.reviewCard}>
              <div className={styles.reviewHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={styles.reviewerName}>{rev.reviewer}</span>
                  <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                    <Award size={10} style={{ marginRight: '2px' }} />
                    Đã mua hàng
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className={styles.stars}>{renderStars(rev.rating)}</div>
                  <span className={styles.reviewDate}>
                    <Calendar size={10} style={{ marginRight: '3px', display: 'inline' }} />
                    {rev.date}
                  </span>
                </div>
              </div>
              <p className={styles.reviewComment}>{rev.comment}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
