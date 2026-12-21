import { loadEnvConfig } from '@next/env';
import { manageLocalAI } from './local-ai';

loadEnvConfig(process.cwd(), true);
manageLocalAI(process.argv[2] === 'stop' ? 'stop' : 'start').catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
