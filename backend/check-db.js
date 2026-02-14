const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./competency.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  }
  console.log('✅ Connected to database');
});

console.log('\n🔍 Checking database structure...\n');

// Check users table structure
db.all("PRAGMA table_info(users)", (err, rows) => {
  if (err) {
    console.error('❌ Error checking users table:', err);
    return;
  }

  console.log('📋 Users Table Structure:');
  rows.forEach(row => {
    console.log(`   ${row.cid}. ${row.name} (${row.type}) ${row.notnull ? 'NOT NULL' : ''}`);
  });

  const hasPassword = rows.some(row => row.name === 'password');
  
  if (!hasPassword) {
    console.log('\n❌ PASSWORD COLUMN IS MISSING!');
    console.log('\n🔧 Fixing database...');
    
    // Drop and recreate the table
    db.serialize(() => {
      // Backup existing data
      db.run(`CREATE TABLE IF NOT EXISTS users_backup AS SELECT * FROM users`, (err) => {
        if (err) {
          console.error('Error creating backup:', err);
          return;
        }
        
        // Drop old table
        db.run(`DROP TABLE users`, (err) => {
          if (err) {
            console.error('Error dropping table:', err);
            return;
          }
          
          // Create new table with correct structure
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
              console.error('Error creating new table:', err);
              return;
            }
            
            console.log('✅ Users table recreated successfully');
            
            // Create boss account
            const hashedPassword = bcrypt.hashSync('boss123', 10);
            db.run(`INSERT INTO users (user_id, password, name, year, role) 
                    VALUES (?, ?, ?, ?, ?)`,
              ['boss', hashedPassword, 'Administrator', 10, 'boss'],
              (err) => {
                if (err) {
                  console.error('Error creating boss account:', err);
                } else {
                  console.log('✅ Boss account created');
                  console.log('\n🔑 Login credentials:');
                  console.log('   User ID: boss');
                  console.log('   Password: boss123');
                }
                
                db.close();
                console.log('\n✅ Database fixed successfully!');
              }
            );
          });
        });
      });
    });
  } else {
    console.log('\n✅ Password column exists');
    
    // Check if boss account exists
    db.get("SELECT * FROM users WHERE role = 'boss'", (err, row) => {
      if (err) {
        console.error('Error checking boss account:', err);
      } else if (!row) {
        console.log('\n⚠️  Boss account not found. Creating...');
        const hashedPassword = bcrypt.hashSync('boss123', 10);
        db.run(`INSERT INTO users (user_id, password, name, year, role) 
                VALUES (?, ?, ?, ?, ?)`,
          ['boss', hashedPassword, 'Administrator', 10, 'boss'],
          (err) => {
            if (err) {
              console.error('Error creating boss account:', err);
            } else {
              console.log('✅ Boss account created');
              console.log('\n🔑 Login credentials:');
              console.log('   User ID: boss');
              console.log('   Password: boss123');
            }
            db.close();
          }
        );
      } else {
        console.log('✅ Boss account exists');
        
        // List all users
        db.all("SELECT user_id, name, year, role, status FROM users", (err, users) => {
          if (err) {
            console.error('Error listing users:', err);
          } else {
            console.log('\n👥 Current Users:');
            users.forEach(user => {
              console.log(`   - ${user.user_id} (${user.name}) - ${user.role} - ${user.status}`);
            });
          }
          db.close();
        });
      }
    });
  }
});
