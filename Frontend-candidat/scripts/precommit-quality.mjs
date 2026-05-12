import { execFileSync } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';
const npxCmd = isWindows ? 'npx.cmd' : 'npx';

const textExtensions = new Set([
  '.js',
  '.jsx',
  '.ts',
  '.tsx',
  '.json',
  '.css',
  '.scss',
  '.md',
  '.html',
  '.yml',
  '.yaml',
]);

const eslintExtensions = new Set(['.js', '.jsx', '.ts', '.tsx']);

const getExtension = (filePath) => {
  const index = filePath.lastIndexOf('.');
  return index >= 0 ? filePath.slice(index) : '';
};

const run = (command, args, label) => {
  console.log(`\n> ${label}`);
  execFileSync(command, args, { stdio: 'inherit' });
};

const getStagedFiles = () => {
  try {
    execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      stdio: ['ignore', 'pipe', 'ignore'],
    });

    const output = execFileSync(
      'git',
      ['diff', '--cached', '--name-only', '--diff-filter=ACMR'],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );

    return output
      .split('\n')
      .map((file) => file.trim())
      .filter(Boolean);
  } catch {
    console.log('Git metadata unavailable, skipping staged-file detection.');
    return [];
  }
};

const stagedFiles = getStagedFiles();

if (stagedFiles.length === 0) {
  console.log('No staged files detected.');
  console.log('Running typecheck only as a safe fallback.');
  run(npmCmd, ['run', 'typecheck'], 'TypeScript check');
  process.exit(0);
}

const prettierFiles = stagedFiles.filter((file) => textExtensions.has(getExtension(file)));
const eslintFiles = stagedFiles.filter((file) => eslintExtensions.has(getExtension(file)));
const relatedTestFiles = stagedFiles.filter(
  (file) =>
    file.startsWith('src/') &&
    eslintExtensions.has(getExtension(file)) &&
    !file.includes('.d.ts'),
);

if (eslintFiles.length > 0) {
  run(npxCmd, ['eslint', ...eslintFiles], 'ESLint on staged files');
} else {
  console.log('\n> ESLint on staged files');
  console.log('No staged JS/TS files to lint.');
}

if (prettierFiles.length > 0) {
  run(npxCmd, ['prettier', '--check', ...prettierFiles], 'Prettier on staged files');
} else {
  console.log('\n> Prettier on staged files');
  console.log('No staged files supported by Prettier.');
}

run(npmCmd, ['run', 'typecheck'], 'TypeScript check');

if (relatedTestFiles.length > 0) {
  run(
    npxCmd,
    ['vitest', 'related', '--run', '--passWithNoTests', ...relatedTestFiles],
    'Vitest related on staged source files',
  );
} else {
  console.log('\n> Vitest related on staged source files');
  console.log('No staged source files mapped to unit tests.');
}
