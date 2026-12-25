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
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (manifest.dependencies) delete manifest.dependencies[name];
if (Array.isArray(manifest.dsh?.profile?.bundles)) {
  manifest.dsh.profile.bundles = manifest.dsh.profile.bundles.filter(item => item !== name);
}
const temporary = `${manifestPath}.dsh-skill-quick-launcher.tmp`;
fs.writeFileSync(temporary, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
fs.renameSync(temporary, manifestPath);

const linkPath = path.join(profile, 'node_modules', name);
if (fs.lstatSync(linkPath, { throwIfNoEntry: false })?.isSymbolicLink()) {
  const actual = fs.realpathSync(linkPath);
  if (path.resolve(actual).toLowerCase() === path.resolve(root).toLowerCase()) fs.unlinkSync(linkPath);
}
console.log(`已从 profile 移除登记: ${name}`);
console.log('项目源文件保留；没有删除任何会话数据或其他插件。');
