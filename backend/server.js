const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database Setup
const db = new sqlite3.Database('./competency.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize Database Tables
function initializeDatabase() {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    year INTEGER NOT NULL,
    role TEXT DEFAULT 'user',
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (err) {
      console.error('Error creating users table:', err);
    } else {
      console.log('Users table created/verified successfully');
      // Verify table structure
      db.all("PRAGMA table_info(users)", (err, rows) => {
        if (err) {
          console.error('Error checking table structure:', err);
        } else {
          console.log('Users table structure:');
          rows.forEach(row => {
            console.log(`  - ${row.name}: ${row.type}`);
          });
        }
      });
    }
  });

  // Competency scores table (24 columns for competencies)
  db.run(`CREATE TABLE IF NOT EXISTS competency_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    
    -- Core Competency (5 columns)
    core_1 INTEGER DEFAULT 0,
    core_2 INTEGER DEFAULT 0,
    core_3 INTEGER DEFAULT 0,
    core_4 INTEGER DEFAULT 0,
    core_5 INTEGER DEFAULT 0,
    
    -- Functional (4 columns)
    functional_1 INTEGER DEFAULT 0,
    functional_2 INTEGER DEFAULT 0,
    functional_3 INTEGER DEFAULT 0,
    functional_4 INTEGER DEFAULT 0,
    
    -- Specific (3 columns)
    specific_1 INTEGER DEFAULT 0,
    specific_2 INTEGER DEFAULT 0,
    specific_3 INTEGER DEFAULT 0,
    
    -- Managerial Competency (4 columns)
    managerial_1 INTEGER DEFAULT 0,
    managerial_2 INTEGER DEFAULT 0,
    managerial_3 INTEGER DEFAULT 0,
    managerial_4 INTEGER DEFAULT 0,
    
    -- Additional (8 columns for various competencies)
    comp_17 INTEGER DEFAULT 0,
    comp_18 INTEGER DEFAULT 0,
    comp_19 INTEGER DEFAULT 0,
    comp_20 INTEGER DEFAULT 0,
    comp_21 INTEGER DEFAULT 0,
    comp_22 INTEGER DEFAULT 0,
    comp_23 INTEGER DEFAULT 0,
    comp_24 INTEGER DEFAULT 0,
    
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
  )`);

  // Standard scores table (reference scores for each level)
  db.run(`CREATE TABLE IF NOT EXISTS standard_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level TEXT NOT NULL,
    
    core_1 INTEGER DEFAULT 0,
    core_2 INTEGER DEFAULT 0,
    core_3 INTEGER DEFAULT 0,
    core_4 INTEGER DEFAULT 0,
    core_5 INTEGER DEFAULT 0,
    
    functional_1 INTEGER DEFAULT 0,
    functional_2 INTEGER DEFAULT 0,
    functional_3 INTEGER DEFAULT 0,
    functional_4 INTEGER DEFAULT 0,
    
    specific_1 INTEGER DEFAULT 0,
    specific_2 INTEGER DEFAULT 0,
    specific_3 INTEGER DEFAULT 0,
    
    managerial_1 INTEGER DEFAULT 0,
    managerial_2 INTEGER DEFAULT 0,
    managerial_3 INTEGER DEFAULT 0,
    managerial_4 INTEGER DEFAULT 0,
    
    comp_17 INTEGER DEFAULT 0,
    comp_18 INTEGER DEFAULT 0,
    comp_19 INTEGER DEFAULT 0,
    comp_20 INTEGER DEFAULT 0,
    comp_21 INTEGER DEFAULT 0,
    comp_22 INTEGER DEFAULT 0,
    comp_23 INTEGER DEFAULT 0,
    comp_24 INTEGER DEFAULT 0
  )`, () => {
    // Insert default standard scores
    db.get('SELECT COUNT(*) as count FROM standard_scores', (err, row) => {
      if (row.count === 0) {
        insertDefaultStandards();
      }
    });
  });

  // Create default boss account
  db.get("SELECT * FROM users WHERE role = 'boss'", (err, row) => {
    if (!row) {
      const hashedPassword = bcrypt.hashSync('boss123', 10);
      db.run(`INSERT INTO users (user_id, password, name, year, role) 
              VALUES (?, ?, ?, ?, ?)`,
        ['boss', hashedPassword, 'Administrator', 10, 'boss'],
        (err) => {
          if (err) {
            console.error('Error creating boss account:', err);
          } else {
            console.log('Boss account created: user_id=boss, password=boss123');
          }
        }
      );
    }
  });
}

// Insert default standard scores based on the image
function insertDefaultStandards() {
  const standards = [
    { level: 'novice', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    { level: 'beginner', values: [1, 2, 3, 4, 5, 1, 2, 3, 4, 1, 2, 3, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4] },
    { level: 'competent', values: [2, 3, 4, 5, 5, 2, 3, 4, 4, 2, 3, 3, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4] },
    { level: 'charge_nurse', values: [3, 4, 5, 5, 5, 3, 4, 4, 4, 3, 4, 4, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4] }
  ];

  standards.forEach(standard => {
    db.run(`INSERT INTO standard_scores (
      level, core_1, core_2, core_3, core_4, core_5,
      functional_1, functional_2, functional_3, functional_4,
      specific_1, specific_2, specific_3,
      managerial_1, managerial_2, managerial_3, managerial_4,
      comp_17, comp_18, comp_19, comp_20, comp_21, comp_22, comp_23, comp_24
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [standard.level, ...standard.values]
    );
  });
}

// Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// Boss-only Middleware
function requireBoss(req, res, next) {
  if (req.user.role !== 'boss') {
    return res.status(403).json({ error: 'Boss access required' });
  }
  next();
}

// ==================== AUTH ROUTES ====================

// Login
app.post('/api/auth/login', (req, res) => {
  const { user_id, password } = req.body;

  db.get('SELECT * FROM users WHERE user_id = ?', [user_id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        year: user.year,
        role: user.role
      }
    });
  });
});

// Get current user info
app.get('/api/auth/me', authenticateToken, (req, res) => {
  db.get('SELECT user_id, name, year, role, status FROM users WHERE user_id = ?',
    [req.user.userId],
    (err, user) => {
      if (err || !user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    }
  );
});

// ==================== USER ROUTES ====================

// Get user's own scores
app.get('/api/user/scores', authenticateToken, (req, res) => {
  db.get('SELECT * FROM competency_scores WHERE user_id = ?',
    [req.user.userId],
    (err, scores) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!scores) {
        // Create initial scores if not exist
        db.run(`INSERT INTO competency_scores (user_id) VALUES (?)`,
          [req.user.userId],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Error creating scores' });
            }
            db.get('SELECT * FROM competency_scores WHERE user_id = ?',
              [req.user.userId],
              (err, newScores) => {
                res.json(newScores || {});
              }
            );
          }
        );
      } else {
        res.json(scores);
      }
    }
  );
});

// Update user's own scores
app.put('/api/user/scores', authenticateToken, (req, res) => {
  const scores = req.body;
  
  const columns = Object.keys(scores).filter(k => k.startsWith('core_') || 
    k.startsWith('functional_') || k.startsWith('specific_') || 
    k.startsWith('managerial_') || k.startsWith('comp_')).join(', ');
  
  const placeholders = Object.keys(scores).filter(k => k.startsWith('core_') || 
    k.startsWith('functional_') || k.startsWith('specific_') || 
    k.startsWith('managerial_') || k.startsWith('comp_')).map(() => '?').join(', ');
  
  const values = Object.keys(scores).filter(k => k.startsWith('core_') || 
    k.startsWith('functional_') || k.startsWith('specific_') || 
    k.startsWith('managerial_') || k.startsWith('comp_')).map(k => scores[k]);

  if (columns.length === 0) {
    return res.status(400).json({ error: 'No valid scores provided' });
  }

  const setClause = Object.keys(scores).filter(k => k.startsWith('core_') || 
    k.startsWith('functional_') || k.startsWith('specific_') || 
    k.startsWith('managerial_') || k.startsWith('comp_')).map(k => `${k} = ?`).join(', ');

  db.run(`UPDATE competency_scores SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
          WHERE user_id = ?`,
    [...values, req.user.userId],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error updating scores' });
      }
      res.json({ success: true, message: 'Scores updated' });
    }
  );
});

// ==================== BOSS ROUTES ====================

// Get all users (boss only)
app.get('/api/boss/users', authenticateToken, requireBoss, (req, res) => {
  db.all('SELECT user_id, name, year, role, status, created_at FROM users WHERE role != ?',
    ['boss'],
    (err, users) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(users);
    }
  );
});

// Add new user (boss only)
app.post('/api/boss/users', authenticateToken, requireBoss, (req, res) => {
  const { user_id, password, name, year } = req.body;

  if (!user_id || !password || !name || !year) {
    return res.status(400).json({ error: 'All fields required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(`INSERT INTO users (user_id, password, name, year, role) 
          VALUES (?, ?, ?, ?, 'user')`,
    [user_id, hashedPassword, name, year],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'User ID already exists' });
        }
        return res.status(500).json({ error: 'Error creating user' });
      }

      // Create initial scores for new user
      db.run(`INSERT INTO competency_scores (user_id) VALUES (?)`, [user_id]);

      res.json({ success: true, message: 'User created', userId: user_id });
    }
  );
});

// Update user (boss only)
app.put('/api/boss/users/:userId', authenticateToken, requireBoss, (req, res) => {
  const { userId } = req.params;
  const { name, year, status, password } = req.body;

  let query = 'UPDATE users SET ';
  let values = [];
  let updates = [];

  if (name) {
    updates.push('name = ?');
    values.push(name);
  }
  if (year) {
    updates.push('year = ?');
    values.push(year);
  }
  if (status) {
    updates.push('status = ?');
    values.push(status);
  }
  if (password) {
    updates.push('password = ?');
    values.push(bcrypt.hashSync(password, 10));
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  query += updates.join(', ') + ' WHERE user_id = ? AND role != ?';
  values.push(userId, 'boss');

  db.run(query, values, function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error updating user' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true, message: 'User updated' });
  });
});

// Delete user (boss only)
app.delete('/api/boss/users/:userId', authenticateToken, requireBoss, (req, res) => {
  const { userId } = req.params;

  db.run('DELETE FROM users WHERE user_id = ? AND role != ?',
    [userId, 'boss'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error deleting user' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ success: true, message: 'User deleted' });
    }
  );
});

// Get all users with scores and comparison (boss only)
app.get('/api/boss/dashboard', authenticateToken, requireBoss, (req, res) => {
  const query = `
    SELECT 
      u.user_id, u.name, u.year, u.status,
      cs.*
    FROM users u
    LEFT JOIN competency_scores cs ON u.user_id = cs.user_id
    WHERE u.role != 'boss'
    ORDER BY u.name
  `;

  db.all(query, (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    // Get standard scores
    db.all('SELECT * FROM standard_scores', (err, standards) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({
        users,
        standards
      });
    });
  });
});

// Get standard scores
app.get('/api/standards', authenticateToken, (req, res) => {
  db.all('SELECT * FROM standard_scores', (err, standards) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(standards);
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
