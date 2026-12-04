// pre-commit hook: Semgrep p/security-audit on the staged files.
// Uses `semgrep` from PATH when installed; on Windows, where Semgrep runs only under WSL, it uses
// the machine's WSL wrapper at ~/.security-hooks/semgrep_wsl.py when present. If neither exists
// the hook says so and passes: CI (.github/workflows/security.yml) runs Semgrep on every push.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const files = process.argv.slice(2);
if (files.length === 0) process.exit(0);

const run = (command, args) => spawnSync(command, args, { stdio: 'inherit', shell: false });
const onPath = spawnSync('semgrep', ['--version'], { stdio: 'ignore', shell: false }).status === 0;
if (onPath) {
  process.exit(run('semgrep', ['scan', '--error', '--quiet', '--metrics=off', '--config', 'p/security-audit', ...files]).status ?? 1);
}
const wslWrapper = join(homedir(), '.security-hooks', 'semgrep_wsl.py');
if (existsSync(wslWrapper)) process.exit(run('python', [wslWrapper, ...files]).status ?? 1);

console.warn('semgrep-hook: Semgrep is not installed here, so this local check was skipped. CI runs it on every push.');
process.exit(0);
