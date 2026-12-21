import { startLocalDatabase } from './local-db';

async function main() {
  const server = await startLocalDatabase();
  if (!server) return;
  const stop = () => server.stop({ doCleanup: false });
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}

main().catch((error) => {
  console.error('Local MongoDB failed to start.', error);
  process.exitCode = 1;
});
