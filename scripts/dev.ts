import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { loadEnvConfig } from '@next/env';
import { startLocalDatabase, usesLocalDatabase } from './local-db';
import { existsSync } from 'node:fs';
import { manageLocalAI, modelPath } from './local-ai';

async function main() {
  // Let Next load and refresh its own .env files in the child process.
  const env = { ...process.env };
  const { combinedEnv } = loadEnvConfig(process.cwd(), true);
  const provider = combinedEnv.AI_PROVIDER?.trim().toLowerCase() || 'local';
  if (provider === 'local' && combinedEnv.LOCAL_AI_AUTOSTART !== '0' && existsSync(modelPath())) {
    // The rest of the app should still open while the model loads or if Docker is offline.
    void manageLocalAI('start').catch(() =>
      console.warn('Local AI unavailable. Run npm run ai:start to see details.')
    );
  }
  const database = usesLocalDatabase(combinedEnv.MONGODB_URI)
    ? await startLocalDatabase()
    : undefined;

  try {
    const next = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'dev', ...process.argv.slice(2)], {
      stdio: 'inherit',
      env,
    });
    process.once('SIGINT', () => next.kill('SIGINT'));
    process.once('SIGTERM', () => next.kill('SIGTERM'));
    const [code] = await once(next, 'exit');
    process.exitCode = code ?? 0;
  } finally {
    // Leave any externally managed MongoDB instance alone.
    await database?.stop({ doCleanup: false });
  }
}

main().catch((error) => {
  console.error('Development startup failed.', error);
  process.exitCode = 1;
});
