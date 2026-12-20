require('dotenv').config();

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const app = require('../src/app');
const Task = require('../src/models/Task');

const testDatabaseName = 'taskflow_api_test';
let server;
let baseUrl;

before(async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be set to run API tests.');
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: testDatabaseName });
  await Task.deleteMany({});

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  if (mongoose.connection.readyState === 1) {
    await Task.deleteMany({});
    await mongoose.disconnect();
  }
});

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json();
  return { response, body };
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

test('creates, lists, reads, updates, and deletes tasks', async () => {
  const created = await request(
    '/api/tasks',
    jsonOptions('POST', {
      title: '  Prepare assessment  ',
      description: '  Review requirements  ',
      dueDate: '2020-01-02',
    })
  );

  assert.equal(created.response.status, 201);
  assert.equal(created.body.success, true);
  assert.equal(created.body.data.title, 'Prepare assessment');
  assert.equal(created.body.data.description, 'Review requirements');
  assert.equal(created.body.data.priority, 'Medium');
  assert.equal(created.body.data.status, 'Pending');
  assert.ok(created.body.data.createdAt);
  assert.ok(created.body.data.updatedAt);

  const id = created.body.data._id;
  const list = await request('/api/tasks');
  assert.equal(list.response.status, 200);
  assert.ok(list.body.data.some((task) => task._id === id));

  const found = await request(`/api/tasks/${id}`);
  assert.equal(found.response.status, 200);
  assert.equal(found.body.data._id, id);

  const updated = await request(
    `/api/tasks/${id}`,
    jsonOptions('PUT', { status: 'In Progress', priority: 'High' })
  );
  assert.equal(updated.response.status, 200);
  assert.equal(updated.body.data.status, 'In Progress');
  assert.equal(updated.body.data.priority, 'High');

  const deleted = await request(`/api/tasks/${id}`, { method: 'DELETE' });
  assert.equal(deleted.response.status, 200);
  assert.equal(deleted.body.success, true);
  assert.equal(deleted.body.data.id, id);
});

test('combines title search, status, and priority filters', async () => {
  await Task.create([
    {
      title: 'Release project report',
      dueDate: '2020-01-01',
      status: 'In Progress',
      priority: 'High',
    },
    {
      title: 'Release notes',
      dueDate: '2020-01-01',
      status: 'In Progress',
      priority: 'Low',
    },
    {
      title: 'Project report',
      dueDate: '2020-01-01',
      status: 'Pending',
      priority: 'High',
    },
  ]);

  const result = await request(
    '/api/tasks?search=PROJECT%20REPORT&status=In%20Progress&priority=High'
  );

  assert.equal(result.response.status, 200);
  assert.equal(result.body.data.length, 1);
  assert.equal(result.body.data[0].title, 'Release project report');
});

test('allows the configured Vite origin to make CORS preflight requests', async () => {
  const response = await fetch(`${baseUrl}/api/tasks`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  });

  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.match(response.headers.get('access-control-allow-methods'), /POST/);
  assert.match(response.headers.get('access-control-allow-headers'), /Content-Type/i);
});

test('allows an origin configured in CLIENT_ORIGIN', async () => {
  const originalClientOrigin = process.env.CLIENT_ORIGIN;
  process.env.CLIENT_ORIGIN = 'http://localhost:5173, http://localhost:5174';

  try {
    const response = await fetch(`${baseUrl}/api/tasks`, {
      headers: { Origin: 'http://localhost:5174' },
    });

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5174');
  } finally {
    if (originalClientOrigin === undefined) {
      delete process.env.CLIENT_ORIGIN;
    } else {
      process.env.CLIENT_ORIGIN = originalClientOrigin;
    }
  }
});

test('does not grant CORS access to a disallowed origin', async () => {
  const response = await fetch(`${baseUrl}/api/tasks`, {
    headers: { Origin: 'https://untrusted.example' },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});

test('rejects preflight requests from a disallowed origin', async () => {
  const response = await fetch(`${baseUrl}/api/tasks`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://untrusted.example',
      'Access-Control-Request-Method': 'POST',
    },
  });

  assert.equal(response.status, 403);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});

test('returns 400 for invalid task input and filters', async () => {
  const missingRequired = await request(
    '/api/tasks',
    jsonOptions('POST', { title: 'Missing due date' })
  );
  assert.equal(missingRequired.response.status, 400);
  assert.equal(missingRequired.body.success, false);
  assert.ok(missingRequired.body.errors.some((error) => error.field === 'dueDate'));

  const invalidEnum = await request(
    '/api/tasks',
    jsonOptions('POST', {
      title: 'Invalid priority',
      dueDate: '2020-01-01',
      priority: 'Urgent',
    })
  );
  assert.equal(invalidEnum.response.status, 400);

  const invalidQuery = await request('/api/tasks?status=Blocked');
  assert.equal(invalidQuery.response.status, 400);

  const invalidSearch = await request('/api/tasks?search=one&search=two');
  assert.equal(invalidSearch.response.status, 400);

  const invalidJson = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(invalidJson.status, 400);
  assert.equal((await invalidJson.json()).message, 'Request body contains invalid JSON.');
});

test('returns 400 for malformed IDs and 404 for missing tasks', async () => {
  const malformedGet = await request('/api/tasks/not-an-id');
  assert.equal(malformedGet.response.status, 400);

  const malformedUpdate = await request(
    '/api/tasks/not-an-id',
    jsonOptions('PUT', { title: 'Updated' })
  );
  assert.equal(malformedUpdate.response.status, 400);

  const malformedDelete = await request('/api/tasks/not-an-id', { method: 'DELETE' });
  assert.equal(malformedDelete.response.status, 400);

  const missingId = new mongoose.Types.ObjectId().toString();
  const missingGet = await request(`/api/tasks/${missingId}`);
  assert.equal(missingGet.response.status, 404);

  const missingUpdate = await request(
    `/api/tasks/${missingId}`,
    jsonOptions('PUT', { title: 'Updated' })
  );
  assert.equal(missingUpdate.response.status, 404);

  const missingDelete = await request(`/api/tasks/${missingId}`, { method: 'DELETE' });
  assert.equal(missingDelete.response.status, 404);
});
