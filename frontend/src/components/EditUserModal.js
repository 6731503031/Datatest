import React, { useState } from 'react';

function EditUserModal({ user, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: user.name,
    year: user.year,
    password: '' // ถ้าไม่ต้องการเปลี่ยนรหัสผ่านให้เว้นว่าง
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const updateData = {
        name: formData.name,
        year: formData.year
      };
      
      // เพิ่มรหัสผ่านเฉพาะถ้ามีการกรอก
      if (formData.password) {
        updateData.password = formData.password;
      }

      await onSubmit(user.user_id, updateData);
    } catch (err) {
      setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขผู้ใช้');
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ แก้ไขข้อมูลผู้ใช้</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>รหัสผู้ใช้</label>
            <input
              type="text"
              className="form-input"
              value={user.user_id}
              disabled
              style={{ opacity: 0.6, cursor: 'not-allowed' }}
            />
            <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              ไม่สามารถแก้ไขรหัสผู้ใช้ได้
            </small>
          </div>

          <div className="form-group">
            <label>ชื่อ-นามสกุล *</label>
            <input
              type="text"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="กรอกชื่อ-นามสกุล"
              required
            />
          </div>

          <div className="form-group">
            <label>ประสบการณ์ (ปี) *</label>
            <input
              type="number"
              name="year"
              className="form-input"
              value={formData.year}
              onChange={handleChange}
              placeholder="กรอกจำนวนปีประสบการณ์"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>รหัสผ่านใหม่</label>
            <input
              type="password"
              name="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              placeholder="เว้นว่างไว้หากไม่ต้องการเปลี่ยน"
            />
            <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              กรอกเฉพาะเมื่อต้องการเปลี่ยนรหัสผ่าน
            </small>
          </div>

          <div className="btn-group">
            <button 
              type="submit" 
              className="btn-success"
              disabled={loading}
            >
              {loading ? 'กำลังบันทึก...' : '💾 บันทึกการแก้ไข'}
            </button>
            <button 
              type="button" 
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditUserModal;
