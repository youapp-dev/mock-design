const fs = require('node:fs');
const path = require('node:path');

const directory = process.argv[2];
const indexPath = path.join(directory, 'index.html');
const marker = '<!-- timeline:published-data -->';
const html = fs.readFileSync(indexPath, 'utf8');
if (!html.includes(marker)) throw Error('The Timeline data marker is missing.');

const data = JSON.parse(fs.readFileSync(path.join(directory, 'published.json'), 'utf8'));
const embedded = JSON.stringify(data).replace(/</g, '\\u003c');
const script = ['data.js', 'timeline.js'].map(file => fs.readFileSync(path.join(directory, file), 'utf8')).join('\n');
const styles = ['../design-system/tokens.css', 'timeline.css'].map(file => fs.readFileSync(path.join(directory, file), 'utf8')).join('\n');
if (/<\/script/i.test(script) || /<\/style/i.test(styles)) throw Error('A Timeline asset contains an inline HTML closing tag.');
const logoPath = '../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg';
const logo = fs.readFileSync(path.join(directory, logoPath)).toString('base64');

fs.writeFileSync(indexPath, html
  .replace('<link rel="stylesheet" href="../design-system/tokens.css">', () => '<style>' + styles + '</style>')
  .replace('<link rel="stylesheet" href="./timeline.css">', '')
  .replace('<script src="./data.js" defer></script>', '')
  .replace('<script src="./timeline.js" defer></script>', '')
  .replace(logoPath, () => 'data:image/svg+xml;base64,' + logo)
  .replace(marker, () => '<script type="application/json" id="published-data">' + embedded + '</script>\n<script>' + script + '</script>'));
