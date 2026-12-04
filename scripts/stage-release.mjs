// Stages a versioned release folder for the VPS, exactly like the earlier hand-made ones:
//   memory/deployment/releases/<id>/{.env, compose.yaml, nginx.conf, plumbing.caddy, dist/...}
//   memory/deployment/releases/manifest-<id>.sha256   (sha256 of every file, "<hash> *./<path>")
//   memory/deployment/<id>.tar.gz                     (the folder, for upload)
// The .env is copied from the previous release (never printed). nginx.conf and plumbing.caddy
// are rendered from deploy/*.template with values from config/site.json and that .env.
// Usage: npm run build && npm run stage-release [-- <release-id>]
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import site from '../config/site.json' with { type: 'json' };
import operations from '../config/operations.json' with { type: 'json' };

const root = fileURLToPath(new URL('..', import.meta.url));
const deployDir = join(root, 'memory', 'deployment');
const releasesDir = join(deployDir, 'releases');
const dist = join(root, 'dist');

if (!existsSync(releasesDir)) {
  throw new Error('memory/deployment/releases/ is missing: the release record is private and lives only on the operator machine.');
}
const releaseIds = readdirSync(releasesDir).filter((n) => /^\d{8}-preview-\d{2}$/.test(n)).toSorted();
const previous = releaseIds.at(-1);
if (!previous) throw new Error('No previous release folder to copy the .env from. For a first release, create one with a .env based on .env.example.');

const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const sameDay = releaseIds.filter((id) => id.startsWith(`${today}-`)).length;
const id = process.argv[2] ?? `${today}-preview-${String(sameDay + 1).padStart(2, '0')}`;
if (!/^\d{8}-preview-\d{2}$/.test(id)) throw new Error(`Bad release id: ${id}`);
const target = join(releasesDir, id);
if (existsSync(target)) throw new Error(`Release ${id} already exists; never overwrite a release.`);
for (const evidence of [join(releasesDir, `manifest-${id}.sha256`), join(deployDir, `${id}.tar.gz`)]) {
  if (existsSync(evidence)) throw new Error(`${evidence} already exists; release evidence is never overwritten.`);
}
if (!existsSync(join(dist, '404.html'))) throw new Error('dist/ is missing; run npm run build first.');

const env = Object.fromEntries(
  readFileSync(join(releasesDir, previous, '.env'), 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^[A-Z_]+=/.test(line))
    .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
);
for (const key of ['WEB_IMAGE', 'HTTP_PORT', 'NETWORK_SUBNET']) {
  if (!env[key]) throw new Error(`Previous release .env lacks ${key}`);
}

const nginxValues = (s) => ({ ORIGIN_RATE: String(s.origin.rateLimitPerSecond), ORIGIN_BURST: String(s.origin.rateLimitBurst) });

const render = (templatePath, values) => {
  let text = readFileSync(join(root, templatePath), 'utf8');
  for (const [key, value] of Object.entries(values)) text = text.split(`%%${key}%%`).join(value);
  if (/%%[A-Z_]+%%/.test(text)) throw new Error(`Unfilled placeholder in ${templatePath}`);
  return text;
};

mkdirSync(target);
cpSync(join(releasesDir, previous, '.env'), join(target, '.env'));
cpSync(join(root, 'deploy', 'compose.yaml'), join(target, 'compose.yaml'));
cpSync(dist, join(target, 'dist'), { recursive: true });
writeFileSync(join(target, 'nginx.conf'), render('deploy/nginx.conf.template', nginxValues(operations)));
writeFileSync(
  join(target, 'plumbing.caddy'),
  render('deploy/plumbing.caddy.template', { PUBLIC_HOST: new URL(site.publicOrigin).host, HTTP_PORT: env.HTTP_PORT })
);

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir).toSorted()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else files.push(full);
  }
};
walk(target);
const manifest = files
  .map((f) => `${createHash('sha256').update(readFileSync(f)).digest('hex')} *./${relative(target, f).split(sep).join('/')}`)
  .toSorted((a, b) => a.slice(66).localeCompare(b.slice(66)))
  .join('\n');
writeFileSync(join(releasesDir, `manifest-${id}.sha256`), `${manifest}\n`);

execFileSync('tar', ['-czf', `${id}.tar.gz`, '-C', 'releases', id], { cwd: deployDir, stdio: 'inherit' });
console.log(`Staged ${id} from ${previous}'s .env: ${files.length} files.`);
console.log(`Manifest: memory/deployment/releases/manifest-${id}.sha256`);
console.log(`Archive:  memory/deployment/${id}.tar.gz`);
