const fs = require('fs');
const { exec } = require('child_process');
const path = require('path');

const targetFile = path.join(__dirname, 'hq-dashboard.html');
let timeout = null;
let lastHash = '';

function getFileHash(filePath) {
  try {
    const crypto = require('crypto');
    const content = fs.readFileSync(filePath);
    return crypto.createHash('md5').update(content).digest('hex');
  } catch (e) {
    return '';
  }
}

lastHash = getFileHash(targetFile);
console.log(`[HQ Sync] Watching ${targetFile} for changes...`);

function deploy() {
  console.log(`[HQ Sync] Changes detected! Starting Cloudflare Worker deployment...`);
  exec('npx wrangler deploy', { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
      console.error(`[HQ Sync] Deploy failed: ${error.message}`);
      return;
    }
    console.log(`[HQ Sync] Deploy successful!\n${stdout}`);
  });
}

// 5초 간격으로 파일 변경 체크
setInterval(() => {
  const currentHash = getFileHash(targetFile);
  if (currentHash && currentHash !== lastHash) {
    console.log(`[HQ Sync] File modification confirmed.`);
    lastHash = currentHash;
    deploy();
  }
}, 3000);
