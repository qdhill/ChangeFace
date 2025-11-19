# YHZ-CRM - Customer Relationship Management System

A modern, lightweight CRM application built with Node.js, Express, and EJS templates. Manage customers, interactions, tasks, and team members with a clean, intuitive interface.

## Features

- **Customer Management**: Track customer information, status, source, and communication history
- **Interaction Tracking**: Log calls, meetings, emails, and other customer interactions
- **Task Management**: Create and assign tasks with priorities and due dates
- **User Management**: Manage team members with roles and departments
- **Dashboard**: View key metrics and recent activity at a glance
- **Flash Messaging**: User-friendly success and error notifications
- **JSON Data Persistence**: File-based storage with locking and validation

## Technology Stack

- **Backend**: Node.js, Express 4.x
- **View Engine**: EJS (Embedded JavaScript Templates)
- **Frontend**: Bootstrap 5, jQuery 3.x
- **Data Storage**: JSON files with proper-lockfile for concurrency control
- **Session Management**: express-session with connect-flash
- **Code Quality**: ESLint, Prettier

## Prerequisites

- Node.js >= 14.0.0
- npm (Node Package Manager)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd yhz-crm
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The application will create data files automatically on first run.

## Usage

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The application will be available at `http://localhost:3000`

## NPM Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon (auto-reload)
- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Automatically fix ESLint issues
- `npm run format` - Format code with Prettier

## Project Structure

```
yhz-crm/
├── app.js                  # Express application setup
├── bin/
│   └── www                 # Server startup script
├── controllers/            # Request handlers
│   ├── indexController.js
│   ├── customersController.js
│   ├── interactionsController.js
│   ├── tasksController.js
│   └── usersController.js
├── routes/                 # Route definitions
│   ├── index.js
│   ├── customers.js
│   ├── interactions.js
│   ├── tasks.js
│   └── users.js
├── services/               # Business logic layer
│   └── dataService.js     # JSON data persistence
├── middlewares/            # Custom middleware
├── views/                  # EJS templates
│   ├── partials/          # Reusable components
│   │   ├── header.ejs
│   │   ├── sidebar.ejs
│   │   ├── footer.ejs
│   │   └── alerts.ejs
│   ├── customers/
│   ├── interactions/
│   ├── tasks/
│   ├── users/
│   ├── index.ejs          # Dashboard
│   └── error.ejs
├── public/                 # Static assets
│   ├── stylesheets/
│   │   └── style.css
│   └── javascripts/
│       └── main.js
├── data/                   # JSON data files
│   ├── customers.json
│   ├── interactions.json
│   ├── tasks.json
│   └── users.json
├── package.json
├── .eslintrc.json
├── .prettierrc.json
└── README.md
```

## Data Model

### Customers

```json
{
  "id": "1",
  "name": "Customer Name",
  "email": "email@example.com",
  "phone": "+1-555-0100",
  "company": "Company Name",
  "status": "active|prospect|inactive",
  "source": "website|referral|cold_call|event|other",
  "tags": ["tag1", "tag2"],
  "notes": "Additional notes",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Interactions

```json
{
  "id": "1",
  "customerId": "1",
  "type": "call|email|meeting|other",
  "date": "2024-01-01T00:00:00.000Z",
  "duration": "30",
  "outcome": "positive|neutral|negative",
  "notes": "Interaction notes",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Tasks

```json
{
  "id": "1",
  "title": "Task title",
  "customerId": "1",
  "dueDate": "2024-12-31T00:00:00.000Z",
  "status": "pending|in_progress|completed",
  "priority": "low|medium|high",
  "assignedTo": "Team Member",
  "description": "Task description",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Users

```json
{
  "id": "1",
  "name": "User Name",
  "email": "user@example.com",
  "role": "admin|sales|support|user",
  "phone": "+1-555-0100",
  "department": "Sales",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Data Service API

The `dataService` module provides CRUD operations for all data types:

```javascript
const dataService = require('./services/dataService');

// Read all records
const customers = await dataService.getAll('customers');

// Read by ID
const customer = await dataService.getById('customers', '1');

// Create
const newCustomer = await dataService.create('customers', {
  name: 'John Doe',
  email: 'john@example.com',
  // ... other fields
});

// Update
const updated = await dataService.update('customers', '1', {
  name: 'Jane Doe',
});

// Delete
await dataService.remove('customers', '1');
```

## Features Overview

### Dashboard
- Quick statistics (customers, interactions, tasks, users)
- Recent interactions list
- Upcoming tasks overview

### Customer Management
- Full CRUD operations
- Customer detail view with related interactions and tasks
- Status tracking (prospect, active, inactive)
- Source tracking
- Tagging system

### Interaction Tracking
- Log different types of interactions (calls, emails, meetings)
- Track outcomes and duration
- Link to specific customers
- Detailed notes

### Task Management
- Create tasks with due dates
- Priority levels (low, medium, high)
- Status tracking (pending, in progress, completed)
- Assignment to team members
- Customer association

### User Management
- Team member profiles
- Role-based organization (admin, sales, support)
- Department tracking

## Session & Flash Messages

The application uses express-session for session management and connect-flash for user notifications:

- Success messages (green alerts)
- Error messages (red alerts)
- Auto-dismiss after 5 seconds

## Data Persistence

Data is stored in JSON files in the `data/` directory. The system includes:

- **File Locking**: Prevents concurrent write conflicts using proper-lockfile
- **Schema Validation**: Ensures data integrity with required field checks
- **Auto-incrementing IDs**: Automatic ID generation for new records
- **Timestamps**: Automatic createdAt and updatedAt timestamps

## Security Considerations

⚠️ **Important**: This is a demonstration application. For production use, implement:

- User authentication and authorization
- Password hashing (bcrypt)
- CSRF protection
- Input validation and sanitization
- Rate limiting
- HTTPS/SSL
- Environment-based configuration
- Database instead of JSON files
- Proper session secret management

## Development

### Code Style

The project uses ESLint and Prettier for code quality and formatting:

```bash
# Check for issues
npm run lint

# Auto-fix issues
npm run lint:fix

# Format code
npm run format
```

### Adding New Features

1. Create route in `routes/`
2. Create controller in `controllers/`
3. Add business logic to `services/` if needed
4. Create EJS views in `views/`
5. Update navigation in `views/partials/header.ejs` if needed

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, you can change it in `bin/www`:

```javascript
var port = normalizePort(process.env.PORT || '3000');
```

### Data File Corruption

If a data file becomes corrupted, you can delete it and restart the application. It will be recreated with the seed data. Backup important data files regularly.

### Module Not Found

Ensure all dependencies are installed:

```bash
rm -rf node_modules package-lock.json
npm install
```

## License

This project is licensed under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

---

Built with ❤️ using Node.js and Express
