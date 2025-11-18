const { createOrUpdateAdminUser } = require('./utils/auth');
const { loadUsers, saveUsers, hashPassword } = require('./utils/auth');

function seedUsers() {
  console.log('Seeding default users...');
  
  // Create/update admin user
  createOrUpdateAdminUser('admin', 'admin@example.com', 'admin123');
  
  // Create sales user if not exists
  const data = loadUsers();
  const salesUserExists = data.users.find(u => u.username === 'salesuser');
  
  if (!salesUserExists) {
    const salesUser = {
      id: data.users.length + 1,
      username: 'salesuser',
      email: 'sales@example.com',
      password: hashPassword('sales123'),
      role: 'sales',
      createdAt: new Date().toISOString()
    };
    
    data.users.push(salesUser);
    saveUsers(data);
    console.log('Sales user created successfully');
  } else {
    console.log('Sales user already exists');
  }
  
  // Create regular user if not exists
  const regularUserExists = data.users.find(u => u.username === 'regularuser');
  
  if (!regularUserExists) {
    const regularUser = {
      id: data.users.length + 1,
      username: 'regularuser',
      email: 'regular@example.com',
      password: hashPassword('user123'),
      role: 'user',
      createdAt: new Date().toISOString()
    };
    
    data.users.push(regularUser);
    saveUsers(data);
    console.log('Regular user created successfully');
  } else {
    console.log('Regular user already exists');
  }
  
  console.log('\nDefault users seeded:');
  console.log('Admin: admin / admin123');
  console.log('Sales: salesuser / sales123');
  console.log('User: regularuser / user123');
}

// Run seed if called directly
if (require.main === module) {
  seedUsers();
}

module.exports = { seedUsers };