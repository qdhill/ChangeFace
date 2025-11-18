const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, '../users.json');

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function loadUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [] };
  }
}

function saveUsers(data) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
}

function createOrUpdateAdminUser(username, email, password) {
  const data = loadUsers();
  const existingUserIndex = data.users.findIndex(u => u.username === username);
  
  const user = {
    id: existingUserIndex >= 0 ? data.users[existingUserIndex].id : data.users.length + 1,
    username,
    email,
    password: hashPassword(password),
    role: 'admin',
    createdAt: existingUserIndex >= 0 ? data.users[existingUserIndex].createdAt : new Date().toISOString()
  };
  
  if (existingUserIndex >= 0) {
    data.users[existingUserIndex] = user;
    console.log(`Admin user ${username} updated successfully`);
  } else {
    data.users.push(user);
    console.log(`Admin user ${username} created successfully`);
  }
  
  saveUsers(data);
}

// If run directly, create/update default admin user
if (require.main === module) {
  createOrUpdateAdminUser('admin', 'admin@example.com', 'admin123');
}

module.exports = {
  hashPassword,
  loadUsers,
  saveUsers,
  createOrUpdateAdminUser
};