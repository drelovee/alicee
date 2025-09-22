import fs from 'fs-extra';
import path from 'path';

const DIR = process.env.DB_DIR || path.join(process.cwd(), 'data');
const FILE = path.join(DIR, 'messages.json');

await fs.ensureDir(DIR);
if (!(await fs.pathExists(FILE))) {
  await fs.writeJSON(FILE, { users: {} }, { spaces: 2 });
}

async function readAll() {
  try { return await fs.readJSON(FILE); }
  catch { return { users: {} }; }
}
async function writeAll(data) { await fs.writeJSON(FILE, data, { spaces: 2 }); }

export async function addMessage(userId, role, content) {
  const data = await readAll();
  if (!data.users[userId]) data.users[userId] = [];
  data.users[userId].push({ role, content, ts: Date.now() });
  if (data.users[userId].length > 500) data.users[userId] = data.users[userId].slice(-500);
  await writeAll(data);
}
export async function getRecentMessages(userId, limit=12) {
  const data = await readAll();
  const arr = data.users[userId] || [];
  return arr.slice(-limit);
}
export async function clearUser(userId) {
  const data = await readAll();
  delete data.users[userId];
  await writeAll(data);
}
