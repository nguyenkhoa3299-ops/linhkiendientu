import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types/store';
import { ProductIcon } from '../../components/ProductCard/ProductIcon';
import { formatVND } from '../../components/Layout/Layout';
import { showToast } from '../../components/UI/Toast';
import { Edit, Trash2, Plus, X, Search, FileCode, Check } from 'lucide-react';
import styles from './Products.module.css';

interface SpecInput {
  key: string;
  value: string;
}

export const AdminProducts: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Vi Điều Khiển');
  const [formPrice, setFormPrice] = useState(0);
  const [formStock, setFormStock] = useState(0);
  const [formImage, setFormImage] = useState('arduino_uno');
  const [formDescription, setFormDescription] = useState('');
  const [formSpecs, setFormSpecs] = useState<SpecInput[]>([
    { key: 'Điện áp hoạt động', value: '' }
  ]);

  // Filter catalog list
  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('Vi Điều Khiển');
    setFormPrice(50000);
    setFormStock(20);
    setFormImage('arduino_uno');
    setFormDescription('');
    setFormSpecs([{ key: 'Điện áp hoạt động', value: '' }]);
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormPrice(p.price);
    setFormStock(p.stock);
    setFormImage(p.image);
    setFormDescription(p.description);
    
    // Map specifications to array state
    const mappedSpecs = Object.entries(p.specifications).map(([key, value]) => ({
      key,
      value
    }));
    setFormSpecs(mappedSpecs.length > 0 ? mappedSpecs : [{ key: 'Điện áp hoạt động', value: '' }]);
    setIsModalOpen(true);
  };

  const handleAddSpecRow = () => {
    setFormSpecs(prev => [...prev, { key: '', value: '' }]);
  };

  const handleRemoveSpecRow = (index: number) => {
    setFormSpecs(prev => prev.filter((_, i) => i !== index));
  };

  const handleSpecChange = (index: number, field: 'key' | 'value', val: string) => {
    setFormSpecs(prev => prev.map((item, i) => i === index ? { ...item, [field]: val } : item));
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${name}" khỏi kho?`)) {
      deleteProduct(id);
      showToast(`Đã xóa sản phẩm ${name}`, 'success');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName || formPrice <= 0 || formStock < 0) {
      showToast('Vui lòng kiểm tra lại thông tin nhập liệu.', 'warning');
      return;
    }

    // Convert spec array back to Record
    const specsRecord: Record<string, string> = {};
    formSpecs.forEach(spec => {
      if (spec.key.trim() && spec.value.trim()) {
        specsRecord[spec.key.trim()] = spec.value.trim();
      }
    });

    const productPayload = {
      name: formName,
      category: formCategory,
      price: Number(formPrice),
      stock: Number(formStock),
      image: formImage,
      description: formDescription,
      specifications: specsRecord
    };

    if (editingProduct) {
      // Update
      updateProduct({
        ...editingProduct,
        ...productPayload
      });
      showToast(`Đã cập nhật sản phẩm "${formName}"`, 'success');
    } else {
      // Create
      addProduct(productPayload);
      showToast(`Đã thêm mới sản phẩm "${formName}"`, 'success');
    }

    setIsModalOpen(false);
  };

  return (
    <div className="slide-up">
      {/* Header bar actions */}
      <div className={styles.headerRow}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Tìm theo tên/danh mục..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={`${styles.searchInput} input-control`}
          />
        </div>

        <button onClick={openCreateModal} className="btn btn-primary btn-sm">
          <Plus size={14} />
          Thêm linh kiện mới
        </button>
      </div>

      {/* Catalog Table list */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: '60px' }}>Ảnh</th>
              <th>Tên Linh Kiện</th>
              <th>Danh Mục</th>
              <th>Đơn Giá</th>
              <th>Tồn Kho</th>
              <th style={{ width: '90px' }}>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => (
              <tr key={p.id}>
                <td>
                  <div className={styles.productTableImg}>
                    <ProductIcon name={p.image} size={20} />
                  </div>
                </td>
                <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{p.name}</td>
                <td>
                  <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
                    {p.category}
                  </span>
                </td>
                <td style={{ color: 'var(--color-primary)', fontWeight: '700' }}>
                  {formatVND(p.price)}
                </td>
                <td>
                  {p.stock <= 0 ? (
                    <span className="badge badge-danger">Hết hàng</span>
                  ) : p.stock <= 5 ? (
                    <span className="badge badge-warning">Còn {p.stock} (Thấp)</span>
                  ) : (
                    <span className="badge badge-success">Còn {p.stock}</span>
                  )}
                </td>
                <td>
                  <div className={styles.actionsCol}>
                    <button
                      onClick={() => openEditModal(p)}
                      className={styles.actionBtn}
                      title="Sửa thông tin"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className={`${styles.actionBtn} ${styles.deleteBtn}`}
                      title="Xóa linh kiện"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Không tìm thấy linh kiện phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Dialog Form */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileCode size={18} style={{ color: 'var(--color-primary)' }} />
                <span>{editingProduct ? 'Chỉnh Sửa Linh Kiện' : 'Thêm Linh Kiện Mới'}</span>
              </h3>
              <button className={styles.closeBtn} onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.modalBody}>
              <div className={styles.formGrid}>
                
                {/* Product Name */}
                <div className={`${styles.spanFull} input-group`}>
                  <label htmlFor="formName">Tên linh kiện</label>
                  <input
                    id="formName"
                    type="text"
                    required
                    placeholder="Ví dụ: Cảm Biến Khoảng Cách Siêu Âm HC-SR04"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="input-control"
                  />
                </div>

                {/* Category select */}
                <div className="input-group">
                  <label htmlFor="formCategory">Danh mục</label>
                  <select
                    id="formCategory"
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="input-control"
                    style={{ background: 'var(--bg-base)' }}
                  >
                    <option value="Vi Điều Khiển">Vi Điều Khiển</option>
                    <option value="Cảm Biến">Cảm Biến</option>
                    <option value="Động Cơ / Actuator">Động Cơ / Actuator</option>
                    <option value="Hiển Thị">Hiển Thị</option>
                    <option value="Module Driver">Module Driver</option>
                    <option value="Linh Kiện Thụ Động">Linh Kiện Thụ Động</option>
                  </select>
                </div>

                {/* Vector Icon image preset selector */}
                <div className="input-group">
                  <label htmlFor="formImage">Icon giao diện (Vector)</label>
                  <select
                    id="formImage"
                    value={formImage}
                    onChange={e => setFormImage(e.target.value)}
                    className="input-control"
                    style={{ background: 'var(--bg-base)' }}
                  >
                    <option value="arduino_uno">Arduino Chipset</option>
                    <option value="esp32">ESP32 RF Module</option>
                    <option value="dht22">DHT Temperature Sensor</option>
                    <option value="servo_sg90">SG90 Servo Actuator</option>
                    <option value="oled_096">OLED Display Panel</option>
                    <option value="l298n">L298N Motor Driver</option>
                    <option value="resistor_kit">Resistor Band Kit</option>
                    <option value="generic">Generic Circuit Core</option>
                  </select>
                </div>

                {/* Unit Price */}
                <div className="input-group">
                  <label htmlFor="formPrice">Đơn giá (VND)</label>
                  <input
                    id="formPrice"
                    type="number"
                    min="1000"
                    step="1000"
                    required
                    value={formPrice}
                    onChange={e => setFormPrice(Number(e.target.value))}
                    className="input-control"
                  />
                </div>

                {/* Stock Qty */}
                <div className="input-group">
                  <label htmlFor="formStock">Số lượng tồn kho</label>
                  <input
                    id="formStock"
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={e => setFormStock(Number(e.target.value))}
                    className="input-control"
                  />
                </div>

                {/* Description */}
                <div className={`${styles.spanFull} input-group`}>
                  <label htmlFor="formDescription">Mô tả chi tiết sản phẩm</label>
                  <textarea
                    id="formDescription"
                    rows={3}
                    placeholder="Mô tả công dụng, tính năng, và các khuyến cáo sử dụng linh kiện..."
                    value={formDescription}
                    onChange={e => setFormDescription(e.target.value)}
                    className="input-control"
                    style={{ resize: 'vertical' }}
                  />
                </div>
              </div>

              {/* Dynamic specifications key-values */}
              <div className={styles.specsSection}>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>
                  Thông Số Kỹ Thuật (Datasheet)
                </label>

                {formSpecs.map((spec, index) => (
                  <div key={index} className={styles.specRowInput}>
                    <input
                      type="text"
                      placeholder="Thông số (VD: Điện áp)"
                      value={spec.key}
                      onChange={e => handleSpecChange(index, 'key', e.target.value)}
                      className="input-control"
                      style={{ fontSize: '0.8rem', padding: '8px' }}
                    />
                    <input
                      type="text"
                      placeholder="Giá trị (VD: 5 VDC)"
                      value={spec.value}
                      onChange={e => handleSpecChange(index, 'value', e.target.value)}
                      className="input-control"
                      style={{ fontSize: '0.8rem', padding: '8px' }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecRow(index)}
                      className="btn btn-outline btn-sm"
                      style={{ height: '36px', color: 'var(--color-danger)', borderColor: 'rgba(244, 63, 94, 0.2)', padding: 0 }}
                      title="Xóa dòng"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddSpecRow}
                  className={styles.addSpecBtn}
                >
                  <Plus size={12} />
                  Thêm dòng thông số
                </button>
              </div>

              {/* Form buttons */}
              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Check size={14} />
                  <span>{editingProduct ? 'Cập nhật' : 'Tạo mới'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};
