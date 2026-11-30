/**
 * Tự động Push commit lên GitHub & kích hoạt Deploy lên Vercel
 * Được gọi tự động bởi Git post-commit hook (.git/hooks/post-commit) hoặc lệnh `npm run deploy`
 */
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function run(cmd, options = {}) {
  return execSync(cmd, {
    cwd: rootDir,
    stdio: 'inherit',
    ...options
  });
}

async function main() {
  if (process.env.SKIP_AUTO_DEPLOY === '1') {
    return;
  }

  console.log('\n================================================================');
  console.log(' [AUTO-DEPLOY] 1/2: Đang đẩy commit mới lên GitHub (origin/main)...');
  console.log('================================================================');
  try {
    run('git push origin main');
    console.log(' [✓] Đã push commit lên GitHub thành công!');
  } catch (err) {
    console.warn(' [!] Không thể tự động push lên GitHub:', err.message);
  }

  console.log('\n================================================================');
  console.log(' [AUTO-DEPLOY] 2/2: Đang kích hoạt tự động Deploy lên Vercel...');
  console.log('================================================================');

  // Cách 1: Nếu có cấu hình VERCEL_DEPLOY_HOOK_URL trong biến môi trường hoặc file .env
  let deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL || '';
  const envPath = path.join(rootDir, '.env');
  if (!deployHookUrl && fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/^VERCEL_DEPLOY_HOOK_URL=(.+)$/m);
    if (match) deployHookUrl = match[1].trim().replace(/^["']|["']$/g, '');
  }

  if (deployHookUrl) {
    try {
      const res = await fetch(deployHookUrl, { method: 'POST' });
      if (res.ok) {
        console.log(' [✓] Đã kích hoạt Vercel Deploy Hook thành công!');
        return;
      }
    } catch (err) {
      console.warn(' [!] Lỗi khi gọi Vercel Deploy Hook:', err.message);
    }
  }

  // Cách 2: Nếu dự án đã liên kết Vercel CLI (.vercel/project.json), chạy trực tiếp `vercel --prod --yes`
  const vercelProjectConfig = path.join(rootDir, '.vercel', 'project.json');
  if (fs.existsSync(vercelProjectConfig)) {
    try {
      run('vercel --prod --yes');
      console.log(' [✓] Đã deploy trực tiếp lên Vercel Production thành công!');
      return;
    } catch (err) {
      console.warn(' [!] Vercel CLI deploy chưa hoàn tất:', err.message);
    }
  } else {
    console.log(
      ' [i] Commit đã được đẩy lên GitHub (https://github.com/bethuanli1-gif/theastrolish-web).\n' +
      '     - Nếu repo GitHub đã kết nối trên Vercel Dashboard, Vercel sẽ tự động build & deploy ngay lập tức.\n' +
      '     - Hoặc chạy `npx vercel link` 1 lần ở thư mục dự án để script tự gọi `vercel --prod --yes` sau mỗi commit.'
    );
  }
}

main();
