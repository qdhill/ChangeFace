#!/usr/bin/env node

const { loadUsers, saveUsers, hashPassword } = require('./utils/auth');

function createSalesUser(username, email, password) {
  const data = loadUsers();
  const existingUser = data.users.find(u => u.username === username);
  
  if (existingUser) {
    console.log(`User ${username} already exists`);
    return;
  }
  
  const newUser = {
    id: data.users.length + 1,
    username,
    email,
    password: hashPassword(password),
    role: 'sales',
    createdAt: new Date().toISOString()
  };
  
  data.users.push(newUser);
  saveUsers(data);
  console.log(`Sales user ${username} created successfully`);
}

function createRegularUser(username, email, password) {
  const data = loadUsers();
  const existingUser = data.users.find(u => u.username === username);
  
  if (existingUser) {
    console.log(`User ${username} already exists`);
    return;
  }
  
  const newUser = {
    id: data.users.length + 1,
    username,
    email,
    password: hashPassword(password),
    role: 'user',
    createdAt: new Date().toISOString()
  };
  
  data.users.push(newUser);
  saveUsers(data);
  console.log(`Regular user ${username} created successfully`);
}

function listUsers() {
  const data = loadUsers();
  console.log('Current users:');
  data.users.forEach(user => {
    console.log(`- ${user.username} (${user.role}) - ${user.email}`);
  });
}

// Command line interface
const command = process.argv[2];
const username = process.argv[3];
const email = process.argv[4];
const password = process.argv[5];

switch (command) {
  case 'sales':
    if (!username || !email || !password) {
      console.log('Usage: node cli.js sales <username> <email> <password>');
      process.exit(1);
    }
    createSalesUser(username, email, password);
    break;
  case 'user':
    if (!username || !email || !password) {
      console.log('Usage: node cli.js user <username> <email> <password>');
      process.exit(1);
    }
    createRegularUser(username, email, password);
    break;
  case 'list':
    listUsers();
    break;
  default:
    console.log('Available commands:');
    console.log('  node cli.js sales <username> <email> <password> - Create sales user');
    console.log('  node cli.js user <username> <email> <password> - Create regular user');
    console.log('  node cli.js list - List all users');
    console.log('');
    console.log('Examples:');
    console.log('  node cli.js sales john john@example.com password123');
    console.log('  node cli.js user jane jane@example.com password123');
    console.log('  node cli.js list');
}