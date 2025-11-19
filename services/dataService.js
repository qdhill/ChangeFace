const fs = require('fs').promises;
const path = require('path');
const lockfile = require('proper-lockfile');

const DATA_DIR = path.join(__dirname, '..', 'data');

const schemas = {
  customers: {
    required: ['id', 'name', 'email', 'phone', 'company'],
    optional: ['status', 'source', 'tags', 'notes', 'createdAt', 'updatedAt'],
  },
  interactions: {
    required: ['id', 'customerId', 'type', 'date', 'notes'],
    optional: ['duration', 'outcome', 'createdAt', 'updatedAt'],
  },
  tasks: {
    required: ['id', 'title', 'customerId', 'dueDate', 'status'],
    optional: ['priority', 'assignedTo', 'description', 'createdAt', 'updatedAt'],
  },
  users: {
    required: ['id', 'name', 'email', 'role'],
    optional: ['phone', 'department', 'createdAt', 'updatedAt'],
  },
};

function validateRecord(type, record) {
  const schema = schemas[type];
  if (!schema) {
    throw new Error(`Unknown data type: ${type}`);
  }

  for (const field of schema.required) {
    if (!(field in record)) {
      throw new Error(`Missing required field: ${field} in ${type}`);
    }
  }

  return true;
}

async function readData(type) {
  const filePath = path.join(DATA_DIR, `${type}.json`);

  try {
    await fs.access(filePath);
  } catch {
    return [];
  }

  let release;
  try {
    release = await lockfile.lock(filePath, {
      retries: { retries: 5, minTimeout: 100 },
    });

    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw new Error(`Failed to read ${type}: ${error.message}`);
  } finally {
    if (release) {
      await release();
    }
  }
}

async function writeData(type, data) {
  const filePath = path.join(DATA_DIR, `${type}.json`);

  if (!Array.isArray(data)) {
    throw new Error(`Data must be an array for ${type}`);
  }

  for (const record of data) {
    validateRecord(type, record);
  }

  let release;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });

    release = await lockfile.lock(filePath, {
      retries: { retries: 5, minTimeout: 100 },
      realpath: false,
    });

    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    throw new Error(`Failed to write ${type}: ${error.message}`);
  } finally {
    if (release) {
      await release();
    }
  }
}

async function getAll(type) {
  return await readData(type);
}

async function getById(type, id) {
  const data = await readData(type);
  return data.find((item) => item.id === id);
}

async function create(type, record) {
  const data = await readData(type);

  if (!record.id) {
    record.id =
      data.length > 0
        ? Math.max(...data.map((item) => parseInt(item.id) || 0)) + 1
        : 1;
    record.id = record.id.toString();
  }

  record.createdAt = record.createdAt || new Date().toISOString();
  record.updatedAt = record.updatedAt || new Date().toISOString();

  validateRecord(type, record);

  data.push(record);
  await writeData(type, data);

  return record;
}

async function update(type, id, updates) {
  const data = await readData(type);
  const index = data.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new Error(`${type} with id ${id} not found`);
  }

  const updated = {
    ...data[index],
    ...updates,
    id: data[index].id,
    createdAt: data[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  validateRecord(type, updated);

  data[index] = updated;
  await writeData(type, data);

  return updated;
}

async function remove(type, id) {
  const data = await readData(type);
  const filtered = data.filter((item) => item.id !== id);

  if (filtered.length === data.length) {
    throw new Error(`${type} with id ${id} not found`);
  }

  await writeData(type, filtered);
  return true;
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  readData,
  writeData,
};
