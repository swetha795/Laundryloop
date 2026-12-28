import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { getJwtSecret } from './utils/generateToken.js';

const PORT = Number(process.env.PORT) || 5000;

let server;

async function startServer() {
  // Validate JWT secret presence on startup (throws in production if unset)
  getJwtSecret();

  await connectDB();

  server = app.listen(PORT, () => {
    console.log(`[SERVER] LaundryLoop API listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

async function shutdown(signal) {
  console.log(`[SERVER] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (err) => {
  console.error('[SERVER] Unhandled promise rejection:', err?.message || err);
  shutdown('unhandledRejection');
});

startServer().catch((err) => {
  console.error('[SERVER] Failed to start:', err.message);
  process.exit(1);
});
