# UFace Authentication System

This document describes the authentication and user management system implemented for the UFace application.

## Features

- **User Authentication**: Login/logout with bcrypt password hashing
- **Role-Based Access Control**: Admin, Sales, and User roles
- **Session Management**: Secure session-based authentication
- **User Management**: Admin can create, edit, and delete users
- **Role-Based Navigation**: Different navigation options based on user roles
- **JSON Storage**: User data stored in `users.json`

## Default Users

The system comes with a default admin user:
- **Username**: admin
- **Password**: admin123
- **Role**: admin

## Test Users

Additional test users have been created:
- **Sales User**: salesuser / sales123
- **Regular User**: regularuser / user123

## User Roles

### Admin
- Full access to all features
- Can manage users (create, edit, delete)
- Can access reports and user management
- Can access face detection features

### Sales
- Can access reports
- Can access face detection features
- Cannot manage other users

### User
- Can only access face detection features
- Cannot access reports or user management

## CLI User Management

Use the CLI tool to create additional users:

```bash
# Create a sales user
node cli.js sales <username> <email> <password>

# Create a regular user
node cli.js user <username> <email> <password>

# List all users
node cli.js list
```

Examples:
```bash
node cli.js sales john john@example.com password123
node cli.js user jane jane@example.com password123
node cli.js list
```

## Routes

### Authentication Routes
- `GET /auth/login` - Login page
- `POST /auth/login` - Process login
- `GET /auth/logout` - Logout user

### User Management Routes (Admin only)
- `GET /users` - List all users
- `GET /users/new` - Create new user form
- `POST /users` - Create new user
- `GET /users/:id/edit` - Edit user form
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Protected Routes
- `GET /` - Face detection (requires authentication)
- `GET /reports` - Reports (admin and sales only)

## Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **Session Security**: Secure session configuration with expiration
- **Role-Based Access**: Middleware ensures users can only access authorized routes
- **Input Validation**: Form validation on all user inputs
- **CSRF Protection**: Built-in Express CSRF protection

## File Structure

```
├── users.json                 # User data storage
├── utils/
│   └── auth.js               # Authentication utilities
├── middleware/
│   └── auth.js               # Authentication middleware
├── routes/
│   ├── auth.js               # Authentication routes
│   ├── users.js              # User management routes
│   └── reports.js            # Reports routes
├── views/
│   ├── login.ejs             # Login page
│   ├── reports.ejs           # Reports page
│   ├── index.ejs             # Main page (updated)
│   ├── partials/
│   │   └── navigation.ejs    # Navigation component
│   └── users/
│       ├── index.ejs         # User listing
│       ├── new.ejs           # Create user form
│       └── edit.ejs          # Edit user form
└── cli.js                    # CLI user management tool
```

## Getting Started

1. Start the application:
   ```bash
   npm start
   ```

2. Navigate to `http://localhost:3000`

3. You will be redirected to the login page

4. Login with the default admin credentials:
   - Username: admin
   - Password: admin123

5. Once logged in, you can:
   - Access the face detection features
   - Manage users (if admin)
   - View reports (if admin or sales)
   - Logout when finished

## Bootstrap Admin User

To reset or create the admin user, run:
```bash
node utils/auth.js
```

This will create/update the admin user with the credentials:
- Username: admin
- Email: admin@example.com
- Password: admin123
- Role: admin