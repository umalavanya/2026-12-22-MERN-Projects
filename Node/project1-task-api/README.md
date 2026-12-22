Task Management API (Node.js Fundamentals Project)
A hands-on project to deeply learn Node.js core modules (fs, path, os, url), HTTP fundamentals, and Express routing/middleware by building a complete CRUD API with file-based persistence.

📌 Project Overview
Build a Task Management REST API that stores data in a local JSON file (no database). Every concept you learn is applied in a real request flow.

Tech Stack: Node.js, Express (no database, no ORM)

🎯 Learning Objectives
By completing this project, you will understand:

✅ Node core modules: fs, path, os, url

✅ HTTP fundamentals: methods, headers, status codes

✅ Express routing: route params vs query params

✅ Express middleware: application-level vs router-level

✅ RESTful CRUD: GET, POST, PUT, PATCH, DELETE

📁 Project Structure
text
task-api/
├── data/
│   └── tasks.json              # File-based storage
├── routes/
│   └── tasks.js                # Router-level routes + middleware
├── middleware/
│   ├── logger.js               # Application-level logging
│   └── validateTask.js         # Router-level validation
├── utils/
│   └── fileStore.js            # fs + path helpers
├── app.js                      # Express app setup
├── server.js                   # Entry point
└── package.json
🚀 Getting Started
Prerequisites
Node.js v18+

Basic JavaScript knowledge

Installation
bash
mkdir task-api && cd task-api
npm init -y
npm install express

Run the Server
bash
node server.js


# Server running on http://localhost:3000
🔌 API Endpoints
Method	Endpoint	Description	Status Codes
GET	/api/health	System info (uses os module)	200
GET	/api/tasks	List all tasks (supports ?status=&priority=)	200
GET	/api/tasks/:id	Get single task	200, 404
POST	/api/tasks	Create a task	201, 400
PUT	/api/tasks/:id	Full replace a task	200, 400, 404
PATCH	/api/tasks/:id	Partial update a task	200, 400, 404
DELETE	/api/tasks/:id	Delete a task	204, 404
Task Schema
json
{
  "id": "uuid-string",
  "title": "string (required)",
  "description": "string",
  "status": "todo | in-progress | done",
  "priority": "low | medium | high",
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
🧠 How Each Topic Is Covered
1. Node Core Modules
Module	Where Used	What You Learn
fs	utils/fileStore.js	fs.promises.readFile, writeFile, JSON serialization
path	utils/fileStore.js	path.join(__dirname, ...), path.resolve
os	GET /api/health	os.platform(), os.cpus(), os.freemem(), os.uptime()
url	middleware/logger.js	new URL(req.url, base) → pathname, searchParams
Example — utils/fileStore.js:

js
const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'tasks.json');

async function readTasks() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2));
}

module.exports = { readTasks, writeTasks };
Example — GET /api/health (uses os):

js
const os = require('os');

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    platform: os.platform(),
    cpus: os.cpus().length,
    freeMemMB: Math.round(os.freemem() / 1024 / 1024),
    uptimeSec: Math.round(os.uptime()),
  });
});
Example — middleware/logger.js (uses url):

js
const { URL } = require('url');

function logger(req, res, next) {
  const parsed = new URL(req.url, `http://${req.headers.host}`);
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${parsed.pathname}${parsed.search}`
  );
  next();
}

module.exports = logger;
2. HTTP Understanding (Native http First)
Before using Express, write a minimal native server to see what Express abstracts:

js
// native-demo.js — run separately to understand raw HTTP
const http = require('http');

const server = http.createServer((req, res) => {
  console.log('Method:', req.method);
  console.log('Headers:', req.headers);

  if (req.method === 'GET' && req.url === '/ping') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'pong' }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(3001, () => console.log('Native server on :3001'));
Key takeaways:

req.method is a string like 'GET', 'DELETE'

req.headers is a lowercase-keyed object (e.g., req.headers['content-type'])

http.STATUS_CODES[404] === 'Not Found'

You manually parse bodies, set headers, and choose status codes

3. Express Routing: Route Params vs Query Params
Route parameters — dynamic path segments:

js
// GET /api/tasks/abc-123  →  req.params.id === 'abc-123'
router.get('/:id', (req, res) => {
  const { id } = req.params;
  // ...
});
Query parameters — key-value pairs after ?:

js
// GET /api/tasks?status=done&priority=high
// req.query === { status: 'done', priority: 'high' }
router.get('/', async (req, res) => {
  const { status, priority } = req.query;
  let tasks = await readTasks();
  if (status) tasks = tasks.filter(t => t.status === status);
  if (priority) tasks = tasks.filter(t => t.priority === priority);
  res.status(200).json(tasks);
});
Rule of thumb:

Route param = identifies a resource (/tasks/:id)

Query param = filters/modifies a collection (/tasks?status=done)

4. Express Middleware
Application-Level Middleware (app.use)
Runs for every request:

js
// app.js
const express = require('express');
const logger = require('./middleware/logger');
const tasksRouter = require('./routes/tasks');

const app = express();

app.use(express.json());   // parse JSON body
app.use(logger);           // custom logging for all requests

app.use('/api/tasks', tasksRouter);

// Global error handler (application-level)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});
Router-Level Middleware (router.use)
Runs only for requests hitting that router:

js
// routes/tasks.js
const express = require('express');
const router = express.Router();
const validateTask = require('../middleware/validateTask');

// Router-level middleware — only applies to /api/tasks/*
router.use((req, res, next) => {
  console.log('Tasks router hit');
  next();
});

router.post('/', validateTask, async (req, res) => {
  // ...
});
Key difference:

app.use() → bound to the Express app, affects all routes

router.use() → bound to a Router instance, affects only routes mounted on that router

Express docs confirm: both use the same middleware signature (req, res, next), but their scope of application differs.

5. PUT vs PATCH vs DELETE
Method	Semantics	Example Behavior
PUT	Full replacement	Client must send all fields; missing fields become null/default
PATCH	Partial update	Only fields present in req.body are changed
DELETE	Remove resource	Returns 204 No Content on success
PUT implementation:

js
router.put('/:id', validateTask, async (req, res) => {
  const tasks = await readTasks();
  const idx = tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });

  const { title, description = '', status = 'todo', priority = 'medium' } = req.body;
  tasks[idx] = {
    id: tasks[idx].id,
    title,
    description,
    status,
    priority,
    createdAt: tasks[idx].createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeTasks(tasks);
  res.status(200).json(tasks[idx]);
});
PATCH implementation:

js
router.patch('/:id', async (req, res) => {
  const tasks = await readTasks();
  const idx = tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });

  tasks[idx] = {
    ...tasks[idx],
    ...req.body,               // only overwrite provided fields
    id: tasks[idx].id,         // never allow id change
    updatedAt: new Date().toISOString(),
  };
  await writeTasks(tasks);
  res.status(200).json(tasks[idx]);
});
DELETE implementation:

js
router.delete('/:id', async (req, res) => {
  const tasks = await readTasks();
  const filtered = tasks.filter(t => t.id !== req.params.id);
  if (filtered.length === tasks.length) {
    return res.status(404).json({ error: 'Task not found' });
  }
  await writeTasks(filtered);
  res.status(204).send();       // 204 No Content
});
🧪 Testing the API
Use curl or Postman/Thunder Client.

bash
# Health check (os module)
curl http://localhost:3000/api/health

# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Express","priority":"high"}'

# List all
curl http://localhost:3000/api/tasks

# Filter by query params
curl "http://localhost:3000/api/tasks?status=todo&priority=high"

# Get by route param
curl http://localhost:3000/api/tasks/<id>

# Full update (PUT)
curl -X PUT http://localhost:3000/api/tasks/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn Express Deeply","status":"in-progress","priority":"high"}'

# Partial update (PATCH)
curl -X PATCH http://localhost:3000/api/tasks/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# Delete
curl -X DELETE http://localhost:3000/api/tasks/<id>
📅 Suggested Learning Rhythm
Week	Focus	Deliverable
Week 1	Native http server + fs/path/os/url scripts	native-demo.js + fileStore.js
Week 2	Migrate to Express, implement all CRUD routes	Working GET/POST/PUT/PATCH/DELETE
Week 3	Add middleware, validation, error handling, status codes	Complete Task API with clean structure
✅ Self-Check Checklist
Before considering the project complete, verify you can answer:

□ What's the difference between req.params and req.query?
□ When does application-level middleware run vs router-level middleware?
□ Why does path.join matter instead of string concatenation for file paths?
□ What status code should POST return on success? (201)
□ What status code should DELETE return on success? (204)
□ What's the semantic difference between PUT and PATCH?
□ What does req.headers['content-type'] tell you?
□ How does new URL(req.url, base) help parse query strings?
📚 References
Node.js fs docs

Node.js path docs

Node.js os docs

Node.js url docs

Node.js http docs

Express Routing Guide

Express Middleware Guide

📝 License
MIT — free to use for learning.