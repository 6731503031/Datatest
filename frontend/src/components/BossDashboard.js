import React, { useState, useEffect } from 'react';
import { getBossDashboard, getUsers, addUser, updateUser, deleteUser } from '../utils/api';
import AddUserModal from './AddUserModal';
import EditUserModal from './EditUserModal';

function BossDashboard({ user, onLogout }) {
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'users'
  const [dashboardData, setDashboardData] = useState({ users: [], standards: [] });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    loadData();
  }, [view]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (view === 'dashboard') {
        const data = await getBossDashboard();
        setDashboardData(data);
      } else {
        const usersData = await getUsers();
        setUsers(usersData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (userData) => {
    try {
      await addUser(userData);
      setShowAddModal(false);
      loadData();
    } catch (error) {
      throw error;
    }
  };

  const handleUpdateUser = async (userId, userData) => {
    try {
      await updateUser(userId, userData);
      setEditingUser(null);
      loadData();
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('คุณแน่ใจหรือไม่ที่จะลบผู้ใช้นี้?')) {
      try {
        await deleteUser(userId);
        loadData();
      } catch (error) {
        alert('เกิดข้อผิดพลาดในการลบผู้ใช้');
      }
    }
  };

  const handleSuspendUser = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await updateUser(userId, { status: newStatus });
      loadData();
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการอัพเดทสถานะ');
    }
  };

  const calculateTotalDiff = (userScores, standardLevel) => {
    const standard = dashboardData.standards.find(s => s.level === standardLevel) || {};
    let total = 0;
    
    const fields = [
      'core_1', 'core_2', 'core_3', 'core_4', 'core_5',
      'functional_1', 'functional_2', 'functional_3', 'functional_4',
      'specific_1', 'specific_2', 'specific_3',
      'managerial_1', 'managerial_2', 'managerial_3', 'managerial_4'
    ];

    fields.forEach(field => {
      const userScore = userScores[field] || 0;
      const standardScore = standard[field] || 0;
      total += (userScore - standardScore);
    });

    return total;
  };

  const getUserLevel = (years) => {
    if (years <= 1) return 'novice';
    if (years <= 2) return 'beginner';
    if (years <= 3) return 'competent';
    return 'charge_nurse';
  };

  const renderDashboardView = () => {
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loader"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      );
    }

    return (
      <div className="content-card">
        <h2>📈 สรุปคะแนนรวมของทีม</h2>
        
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ชื่อ</th>
                <th>ประสบการณ์</th>
                <th>ระดับ</th>
                <th>สถานะ</th>
                <th>ส่วนต่างจากมาตรฐาน</th>
                <th>Core (5)</th>
                <th>Functional (4)</th>
                <th>Specific (3)</th>
                <th>Managerial (4)</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.users.map(u => {
                const level = getUserLevel(u.year);
                const totalDiff = calculateTotalDiff(u, level);
                
                return (
                  <tr key={u.user_id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</td>
                    <td>{u.year} ปี</td>
                    <td>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px',
                        background: 'var(--surface)',
                        fontSize: '0.85rem'
                      }}>
                        {level}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.status}`}>
                        {u.status === 'active' ? 'ใช้งาน' : 'ระงับ'}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        fontFamily: 'Space Mono, monospace',
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        color: totalDiff >= 0 ? 'var(--success)' : 'var(--danger)'
                      }}>
                        {totalDiff >= 0 ? '+' : ''}{totalDiff}
                      </span>
                    </td>
                    <td>{[1,2,3,4,5].reduce((sum, i) => sum + (u[`core_${i}`] || 0), 0)}</td>
                    <td>{[1,2,3,4].reduce((sum, i) => sum + (u[`functional_${i}`] || 0), 0)}</td>
                    <td>{[1,2,3].reduce((sum, i) => sum + (u[`specific_${i}`] || 0), 0)}</td>
                    <td>{[1,2,3,4].reduce((sum, i) => sum + (u[`managerial_${i}`] || 0), 0)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderUsersView = () => {
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loader"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      );
    }

    return (
      <div className="content-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>👥 จัดการผู้ใช้งาน</h2>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            ➕ เพิ่มผู้ใช้
          </button>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>รหัสผู้ใช้</th>
                <th>ชื่อ</th>
                <th>ประสบการณ์</th>
                <th>สถานะ</th>
                <th>วันที่สร้าง</th>
                <th>การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.user_id}>
                  <td style={{ fontFamily: 'Space Mono, monospace', fontWeight: 600 }}>{u.user_id}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</td>
                  <td>{u.year} ปี</td>
                  <td>
                    <span className={`status-badge ${u.status}`}>
                      {u.status === 'active' ? 'ใช้งาน' : 'ระงับ'}
                    </span>
                  </td>
                  <td>{new Date(u.created_at).toLocaleDateString('th-TH')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        className="action-btn edit"
                        onClick={() => setEditingUser(u)}
                      >
                        แก้ไข
                      </button>
                      <button 
                        className="action-btn suspend"
                        onClick={() => handleSuspendUser(u.user_id, u.status)}
                      >
                        {u.status === 'active' ? 'ระงับ' : 'เปิดใช้'}
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteUser(u.user_id)}
                      >
                        ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-info">
          <h1>ระบบจัดการสำหรับผู้ดูแล</h1>
          <p>ยินดีต้อนรับ, {user.name}</p>
        </div>
        <div className="header-actions">
          <button 
            className={view === 'dashboard' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setView('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={view === 'users' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setView('users')}
          >
            👥 จัดการผู้ใช้
          </button>
          <button className="btn-danger" onClick={onLogout}>
            ออกจากระบบ
          </button>
        </div>
      </div>

      {view === 'dashboard' ? renderDashboardView() : renderUsersView()}

      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddUser}
        />
      )}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSubmit={handleUpdateUser}
        />
      )}
    </div>
  );
}

export default BossDashboard;
