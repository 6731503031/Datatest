import React, { useState, useEffect } from 'react';
import { getUserScores, updateUserScores, getStandards } from '../utils/api';

function UserDashboard({ user, onLogout }) {
  const [scores, setScores] = useState({});
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const competencyStructure = {
    'Core Competency': ['core_1', 'core_2', 'core_3', 'core_4', 'core_5'],
    'Functional': ['functional_1', 'functional_2', 'functional_3', 'functional_4'],
    'Specific': ['specific_1', 'specific_2', 'specific_3'],
    'Managerial Competency': ['managerial_1', 'managerial_2', 'managerial_3', 'managerial_4']
  };

  const competencyLabels = {
    core_1: 'ทักษะที่ 1',
    core_2: 'ทักษะที่ 2',
    core_3: 'ทักษะที่ 3',
    core_4: 'ทักษะที่ 4',
    core_5: 'ทักษะที่ 5',
    functional_1: 'หน้าที่ 1',
    functional_2: 'หน้าที่ 2',
    functional_3: 'หน้าที่ 3',
    functional_4: 'หน้าที่ 4',
    specific_1: 'เฉพาะทางที่ 1',
    specific_2: 'เฉพาะทางที่ 2',
    specific_3: 'เฉพาะทางที่ 3',
    managerial_1: 'การจัดการที่ 1',
    managerial_2: 'การจัดการที่ 2',
    managerial_3: 'การจัดการที่ 3',
    managerial_4: 'การจัดการที่ 4'
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [scoresData, standardsData] = await Promise.all([
        getUserScores(),
        getStandards()
      ]);
      setScores(scoresData);
      setStandards(standardsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = (field, value) => {
    const numValue = parseInt(value) || 0;
    setScores({
      ...scores,
      [field]: Math.max(0, Math.min(5, numValue))
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      await updateUserScores(scores);
      setMessage('บันทึกข้อมูลสำเร็จ');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  const getUserLevel = () => {
    const years = user.year;
    if (years <= 1) return 'novice';
    if (years <= 2) return 'beginner';
    if (years <= 3) return 'competent';
    return 'charge_nurse';
  };

  const getStandardForLevel = () => {
    const level = getUserLevel();
    return standards.find(s => s.level === level) || {};
  };

  const calculateDifference = (field) => {
    const userScore = scores[field] || 0;
    const standard = getStandardForLevel();
    const standardScore = standard[field] || 0;
    return userScore - standardScore;
  };

  const renderScoreDiff = (diff) => {
    if (diff > 0) {
      return <span className="score-diff positive">+{diff}</span>;
    } else if (diff < 0) {
      return <span className="score-diff negative">{diff}</span>;
    }
    return <span className="score-diff neutral">0</span>;
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-info">
          <h1>ยินดีต้อนรับ, {user.name}</h1>
          <p>ประสบการณ์: {user.year} ปี | ระดับ: {getUserLevel()}</p>
        </div>
        <div className="header-actions">
          <button className="btn-danger" onClick={onLogout}>
            ออกจากระบบ
          </button>
        </div>
      </div>

      <div className="content-card">
        <h2>📊 แบบประเมินสมรรถนะ</h2>
        
        {message && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: '12px',
            background: message.includes('สำเร็จ') ? 'rgba(0, 255, 163, 0.1)' : 'rgba(255, 0, 110, 0.1)',
            color: message.includes('สำเร็จ') ? 'var(--success)' : 'var(--danger)',
            border: `1px solid ${message.includes('สำเร็จ') ? 'var(--success)' : 'var(--danger)'}`
          }}>
            {message}
          </div>
        )}

        <div className="competency-grid">
          {Object.entries(competencyStructure).map(([category, fields]) => (
            <div key={category} className="competency-category">
              <div className="category-header">
                <div className="category-icon"></div>
                {category}
              </div>
              {fields.map(field => (
                <div key={field} className="competency-item">
                  <span className="competency-label">{competencyLabels[field]}</span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="number"
                      className="score-input"
                      min="0"
                      max="5"
                      value={scores[field] || 0}
                      onChange={(e) => handleScoreChange(field, e.target.value)}
                    />
                    {renderScoreDiff(calculateDifference(field))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="btn-group">
          <button 
            className="btn-success"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'กำลังบันทึก...' : '💾 บันทึกคะแนน'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
