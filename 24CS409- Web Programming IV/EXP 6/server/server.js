require('dotenv').config();

const app = require('./src/app');
const connectDatabase = require('./src/config/db');

function validateEnvironment() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required; copy .env.example to .env and configure MongoDB');
  }
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.includes('replace_me') ||
    Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32
  ) {
    throw new Error('Set JWT_SECRET to a unique random value of at least 32 bytes');
  }
  return port;
}

async function start() {
  const port = validateEnvironment();
  await connectDatabase();
  const server = app.listen(port, () => {
    console.log(`EventSpot EXP 6 API listening on port ${port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received; closing EventSpot API`);
    server.close(async (error) => {
      if (error) {
        console.error('Could not close the HTTP server cleanly:', error.message);
        process.exitCode = 1;
      }
      const mongoose = require('mongoose');
      await mongoose.disconnect();
    });
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  return server;
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Could not start EventSpot EXP 6 API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { start, validateEnvironment };
