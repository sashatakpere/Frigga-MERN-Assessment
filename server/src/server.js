const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const connectToDatabase = require('./config/db');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectToDatabase();

  app.listen(port, () => {
    console.log(`TaskFlow API listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start the server:', error.message);
  process.exitCode = 1;
});
