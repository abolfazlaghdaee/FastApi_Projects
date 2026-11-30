// Server entry: runs the FastAPI app on the port the service reserves.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import service from './service.mjs';

const { db } = service.load();
const input = service.input();
const port = service.port();

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.join(here, 'app');
const vendorDir = path.join(here, 'vendor');

const env = {
  ...process.env,
  PYTHONPATH: vendorDir,
  PYTHONDONTWRITEBYTECODE: '1',
  PORT: String(port),
  DATABASE_URL: db.url,
  SECRET_KEY: input.secretKey.expose(),
};

if (input.imagekitPrivateKey) {
  env.IMAGEKIT_PRIVATE_KEY = input.imagekitPrivateKey.expose();
}

const child = spawn(
  'python3',
  ['-m', 'uvicorn', 'app:app', '--host', '0.0.0.0', '--port', String(port)],
  { cwd: appDir, env, stdio: 'inherit' },
);

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => child.kill(signal));
}

child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
