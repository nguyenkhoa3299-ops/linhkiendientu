import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard/ProductCard';
import { formatVND } from '../components/Layout/Layout';
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react';
import styles from './Home.module.css';

export const Home: React.FC = () => {
  const { products } = useStore();
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<number>(300000); // 300k VND as default max slider value

  // Get categories and their item counts
  const categoriesInfo = useMemo(() => {
    const counts: Record<string, number> = {};
    let total = 0;
    products.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
      total++;
    });
    return { counts, total };
  }, [products]);

  // Filter logic
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      
      const matchesPrice = product.price <= maxPrice;

      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, searchQuery, selectedCategory, maxPrice]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setMaxPrice(300000);
  };

  return (
    <div className="fade-in">
      {/* Hero Banner Section */}
      <section className={styles.heroSection}>
        <h1 className={styles.heroTitle}>LINH KIỆN ĐIỆN TỬ CHUYÊN NGHIỆP</h1>
        <p className={styles.heroSubtitle}>
          Khám phá hệ sinh thái module phát triển vi điều khiển, cảm biến thông minh và phụ kiện robot chính hãng cho nhà sáng chế kỹ thuật.
        </p>
      </section>

      {/* Main Grid Layout */}
      <div className={styles.shopLayout}>
        
        {/* Sidebar Filters */}
        <aside className={styles.filterSidebar}>
          
          {/* Search Box */}
          <div className={styles.filterBlock}>
            <h3>Tìm Kiếm</h3>
            <div className={styles.searchBox}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`${styles.searchInput} input-control`}
              />
            </div>
          </div>

          {/* Categories Filter */}
          <div className={styles.filterBlock}>
            <h3>Danh Mục</h3>
            <div className={styles.categoryList}>
              <div
                className={`${styles.categoryItem} ${!selectedCategory ? styles.categoryItemActive : ''}`}
                onClick={() => setSelectedCategory(null)}
              >
                <span>Tất cả sản phẩm</span>
                <span className={styles.categoryCount}>{categoriesInfo.total}</span>
              </div>
              
              {Object.entries(categoriesInfo.counts).map(([cat, count]) => (
                <div
                  key={cat}
                  className={`${styles.categoryItem} ${selectedCategory === cat ? styles.categoryItemActive : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span>{cat}</span>
                  <span className={styles.categoryCount}>{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div className={styles.filterBlock}>
            <h3>Khoảng Giá (Tối Đa)</h3>
            <input
              type="range"
              min="20000"
              max="500000"
              step="5000"
              value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              className={styles.priceRangeInput}
            />
            <div className={styles.priceLabels}>
              <span>20.000 đ</span>
              <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{formatVND(maxPrice)}</span>
            </div>
          </div>

          {/* Reset Filters button */}
          <button onClick={handleResetFilters} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
            <RefreshCw size={12} style={{ marginRight: '6px' }} />
            Xóa bộ lọc
          </button>
        </aside>

        {/* Products Grid / View */}
        <section className={styles.catalogView}>
          <div className={styles.catalogHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SlidersHorizontal size={14} />
              <span>Tìm thấy {filteredProducts.length} sản phẩm</span>
            </div>
            {selectedCategory && (
              <span className="badge badge-info">
                Danh mục: {selectedCategory}
              </span>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className={styles.noResults}>
              <p style={{ fontSize: '1.1rem', fontWeight: '500', marginBottom: '8px' }}>Không tìm thấy linh kiện phù hợp</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Vui lòng điều chỉnh từ khóa tìm kiếm hoặc các khoảng giá trị lọc.</p>
              <button className="btn btn-primary btn-sm" onClick={handleResetFilters}>
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className={styles.productGrid}>
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};
