const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const fs = require('fs');

// Delete existing database
if (fs.existsSync('./competency.db')) {
  fs.unlinkSync('./competency.db');
  console.log('🗑️  Old database deleted');
}

console.log('🔨 Creating new database...\n');

const db = new sqlite3.Database('./competency.db', (err) => {
  if (err) {
    console.error('Error creating database:', err);
    process.exit(1);
  }
  console.log('✅ Database created');
});

db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE users (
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
      console.log('✅ Users table created');
    }
  });

  // Create competency_scores table
  db.run(`CREATE TABLE competency_scores (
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
    
    -- Additional (8 columns)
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
  )`, (err) => {
    if (err) {
      console.error('Error creating competency_scores table:', err);
    } else {
      console.log('✅ Competency scores table created');
    }
  });

  // Create standard_scores table
  db.run(`CREATE TABLE standard_scores (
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
  )`, (err) => {
    if (err) {
      console.error('Error creating standard_scores table:', err);
    } else {
      console.log('✅ Standard scores table created');
    }
  });

  // Insert standard scores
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
  console.log('✅ Standard scores inserted');

  // Create boss account
  const hashedPassword = bcrypt.hashSync('boss123', 10);
  db.run(`INSERT INTO users (user_id, password, name, year, role) 
          VALUES (?, ?, ?, ?, ?)`,
    ['boss', hashedPassword, 'Administrator', 10, 'boss'],
    function(err) {
      if (err) {
        console.error('Error creating boss account:', err);
      } else {
        console.log('✅ Boss account created');
        console.log('\n🎉 Database setup complete!\n');
        console.log('🔑 Boss Login Credentials:');
        console.log('   User ID: boss');
        console.log('   Password: boss123\n');
        
        db.close();
      }
    }
  );
});
