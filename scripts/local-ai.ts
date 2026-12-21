import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const exec = promisify(execFile);

export function modelPath() {
  const path = process.env.LOCAL_AI_MODEL_PATH?.trim();
  if (path) return resolve(path);
  return process.env.LOCALAPPDATA
    ? join(process.env.LOCALAPPDATA, 'LifeSync', 'daily', 'coach', 'qwen.gguf')
    : resolve('models', 'qwen.gguf');
}

export async function manageLocalAI(action: 'start' | 'stop') {
  const file = modelPath();
  if (action === 'start' && !existsSync(file)) {
    throw new Error('Set LOCAL_AI_MODEL_PATH to the existing Qwen GGUF file.');
  }
  const docker = (args: string[], timeout = 120_000) =>
    exec('docker', args, {
      env: { ...process.env, MM_GGUF: file },
      windowsHide: true, timeout,
    });
  try {
    await docker(['version', '--format', '{{.Server.Version}}'], 5000);
  } catch {
    if (action === 'stop' || process.platform !== 'win32') throw new Error('Start Docker first.');
    await docker(['desktop', 'start', '--timeout', '90']);
  }

  const command = action === 'start' ? ['up', '-d', '--wait', '--wait-timeout', '100'] : ['down'];
  await docker(['compose', '-p', 'moneymatrix-ai', '-f', 'compose.ai.yaml', ...command], 180_000);
  console.log(action === 'start' ? 'Local Qwen advisor ready.' : 'Local Qwen advisor stopped.');
}
