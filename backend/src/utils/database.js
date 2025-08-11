const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

// Ensure data directory exists
const ensureDataDir = async () => {
  try {
    await fs.access(DATA_DIR);
  } catch (error) {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
};

// Read from JSON file
const readFromJSON = async (filename) => {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, return empty array
      return [];
    }
    throw error;
  }
};

// Write to JSON file
const writeToJSON = async (filename, data) => {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
};

// Append to JSON file (array)
const appendToJSON = async (filename, newItem) => {
  const data = await readFromJSON(filename);
  data.push(newItem);
  await writeToJSON(filename, data);
  return newItem;
};

// Update item in JSON file
const updateInJSON = async (filename, id, updates) => {
  const data = await readFromJSON(filename);
  const index = data.findIndex(item => item.id === id);
  
  if (index === -1) {
    throw new Error('Item not found');
  }
  
  data[index] = { ...data[index], ...updates, updatedAt: new Date().toISOString() };
  await writeToJSON(filename, data);
  return data[index];
};

// Delete from JSON file
const deleteFromJSON = async (filename, id) => {
  const data = await readFromJSON(filename);
  const filteredData = data.filter(item => item.id !== id);
  
  if (data.length === filteredData.length) {
    throw new Error('Item not found');
  }
  
  await writeToJSON(filename, filteredData);
  return true;
};

// Find one item in JSON file
const findOneInJSON = async (filename, query) => {
  const data = await readFromJSON(filename);
  return data.find(item => {
    return Object.keys(query).every(key => item[key] === query[key]);
  });
};

module.exports = {
  readFromJSON,
  writeToJSON,
  appendToJSON,
  updateInJSON,
  deleteFromJSON,
  findOneInJSON
};
