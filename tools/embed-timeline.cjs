const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const directory = process.argv[2];
const indexPath = path.join(directory, 'index.html');
const marker = '<!-- timeline:published-data -->';
const html = fs.readFileSync(indexPath, 'utf8');
if (!html.includes(marker)) throw Error('The Timeline data marker is missing.');

const data = JSON.parse(fs.readFileSync(path.join(directory, 'published.json'), 'utf8'));
const embedded = JSON.stringify(data).replace(/</g, '\\u003c');
const script = fs.readFileSync(path.join(directory, 'timeline.js'));
const revision = createHash('sha256').update(script).digest('hex').slice(0, 12);

fs.writeFileSync(indexPath, html
  .replace('./timeline.js"', './timeline.js?v=' + revision + '"')
  .replace(marker, () => '<script type="application/json" id="published-data">' + embedded + '</script>'));
