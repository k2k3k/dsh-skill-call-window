import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const name = pkg.name;
const profileIndex = process.argv.indexOf('--profile');
const profile = path.resolve(profileIndex >= 0 && process.argv[profileIndex + 1]
  ? process.argv[profileIndex + 1]
  : path.join(os.homedir(), '.dsh', 'profiles', 'desktop'));
const manifestPath = path.join(profile, 'package.json');
if (!fs.existsSync(manifestPath)) throw new Error(`找不到 profile: ${manifestPath}`);

const original = fs.readFileSync(manifestPath, 'utf8');
const manifest = JSON.parse(original);
manifest.dependencies ??= {};
manifest.dsh ??= {};
manifest.dsh.profile ??= {};
manifest.dsh.profile.bundles ??= [];
const linkSpec = `file:${root.replace(/\\/g, '/')}`;
manifest.dependencies[name] = linkSpec;
if (!manifest.dsh.profile.bundles.includes(name)) manifest.dsh.profile.bundles.push(name);

const backupDir = path.join(root, 'backups');
fs.mkdirSync(backupDir, { recursive: true });
const backupPath = path.join(backupDir, 'desktop-package.before.json');
if (!fs.existsSync(backupPath)) fs.writeFileSync(backupPath, original, 'utf8');

const modules = path.join(profile, 'node_modules');
fs.mkdirSync(modules, { recursive: true });
const linkPath = path.join(modules, name);
if (fs.existsSync(linkPath)) {
  let actual;
  try { actual = fs.realpathSync(linkPath); } catch { actual = null; }
  if (!actual || path.resolve(actual).toLowerCase() !== path.resolve(root).toLowerCase()) {
    throw new Error(`已存在不同来源的同名模块，拒绝覆盖：${linkPath}`);
  }
} else {
  fs.symlinkSync(root, linkPath, 'junction');
}

const temporary = `${manifestPath}.dsh-skill-quick-launcher.tmp`;
fs.writeFileSync(temporary, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
fs.renameSync(temporary, manifestPath);
console.log(`已登记到 profile: ${profile}`);
console.log(`依赖: ${name} -> ${linkSpec}`);
console.log('未改动其他依赖、其他 bundle、cordis.patch.yml、核心文件或会话数据。');
