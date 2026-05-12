import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const rootDir = process.cwd();
const gitDir = path.join(rootDir, '.git');

if (!existsSync(gitDir)) {
  console.log('Husky skipped: no .git directory found in this project.');
  process.exit(0);
}

const result = spawnSync('npx', ['husky'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

