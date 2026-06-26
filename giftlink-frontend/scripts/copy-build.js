const fs = require('fs');
const path = require('path');

const source = path.resolve(__dirname, '..', 'build');
const target = path.resolve(__dirname, '..', '..', 'giftwebsite', 'build');

if (!fs.existsSync(source)) {
  process.exit(0);
}

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.cpSync(source, target, { recursive: true });
