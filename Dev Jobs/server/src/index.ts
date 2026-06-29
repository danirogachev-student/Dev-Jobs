import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';

async function start() {
  try {
    await connectDb();
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`DevJobs API listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
