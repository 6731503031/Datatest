import React, { useState } from 'react';

function AddUserModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    user_id: '',
    password: '',
    name: '',
    year: ''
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
      await onSubmit(formData);
    } catch (err) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มผู้ใช้');
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>➕ เพิ่มผู้ใช้ใหม่</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>รหัสผู้ใช้ *</label>
            <input
              type="text"
              name="user_id"
              className="form-input"
              value={formData.user_id}
              onChange={handleChange}
              placeholder="กรอกรหัสผู้ใช้"
              required
            />
          </div>

          <div className="form-group">
            <label>รหัสผ่าน *</label>
            <input
              type="password"
              name="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              placeholder="กรอกรหัสผ่าน"
              required
            />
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

          <div className="btn-group">
            <button 
              type="submit" 
              className="btn-success"
              disabled={loading}
            >
              {loading ? 'กำลังเพิ่มผู้ใช้...' : '✅ เพิ่มผู้ใช้'}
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

export default AddUserModal;
