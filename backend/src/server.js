import { ENV } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

function startServer(port, attemptsLeft = 10) {
  const server = app.listen(port, () => {
    console.log(`\n  ◆ Equilibrium LMS — IM 2204 Strategic Thinking & Game Theory`);
    console.log(`  ├─ Application: http://localhost:${port}`);
    console.log(`  ├─ Health API:  http://localhost:${port}/api/health`);
    console.log(`  └─ Database:    ${ENV.DB_PATH}\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && attemptsLeft > 0) {
      console.warn(`  ! Port ${port} is busy — trying port ${port + 1}...`);
      startServer(port + 1, attemptsLeft - 1);
    } else {
      console.error(err);
      process.exit(1);
    }
  });
}

startServer(ENV.PORT);
