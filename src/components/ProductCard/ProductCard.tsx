import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types/store';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { ProductIcon } from './ProductIcon';
import { formatVND } from '../Layout/Layout';
import { Star, ShoppingCart, Info } from 'lucide-react';
import { showToast } from '../UI/Toast';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { currentUser } = useAuth();
  const { addToCart } = useStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentUser?.role === 'admin') {
      showToast('Tài khoản Admin không được phép mua hàng!', 'error');
      return;
    }
    addToCart(product);
    showToast(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const floor = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<Star key={i} size={12} fill="#fbbf24" stroke="#fbbf24" />);
      } else {
        stars.push(<Star key={i} size={12} stroke="#cbd5e1" />);
      }
    }
    return stars;
  };

  const isOutOfStock = product.stock <= 0;
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className={styles.card}>
      <Link to={`/product/${product.id}`} className={styles.imageWrapper}>
        <span className={styles.categoryBadge}>{product.category}</span>
        
        {isOutOfStock ? (
          <span className={`${styles.stockBadge} badge badge-danger`}>Hết hàng</span>
        ) : product.stock <= 5 ? (
          <span className={`${styles.stockBadge} badge badge-warning`}>Chỉ còn {product.stock}</span>
        ) : (
          <span className={`${styles.stockBadge} badge badge-success`}>Còn hàng</span>
        )}

        <ProductIcon name={product.image} size={64} className="fade-in" />
      </Link>

      <div className={styles.content}>
        <div className={styles.ratingRow}>
          <div className={styles.stars}>{renderStars(product.rating)}</div>
          <span>({product.reviewsCount})</span>
        </div>
        
        <h3 className={styles.title}>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatVND(product.price)}</span>
        </div>
      </div>

      <div className={styles.actionRow}>
        {isAdmin ? (
          <div className={styles.adminRestricted} title="Admin không được mua hàng">
            <span className="badge badge-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              <Info size={12} style={{ marginRight: '4px' }} />
              Admin không mua hàng
            </span>
          </div>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`${styles.buyBtn} btn btn-primary btn-sm`}
            style={{ width: '100%' }}
          >
            <ShoppingCart size={14} />
            <span>{isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
