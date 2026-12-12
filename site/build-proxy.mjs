import { readFileSync, writeFileSync } from 'node:fs';
import { isIP } from 'node:net';

const origin = new URL(process.env.PUBLIC_ORIGIN);
if (!['http:', 'https:'].includes(origin.protocol) || origin.origin !== process.env.PUBLIC_ORIGIN) {
  throw new Error('PUBLIC_ORIGIN must be an HTTP(S) origin without a path or trailing slash');
}

const about = readFileSync('src/about.html', 'utf8').replace('https://meiyang886.top/v1', `${origin.origin}/v1`);
const aboutJson = `"data":${JSON.stringify(about)}`;
const aboutParts = aboutJson.match(/[\s\S]{1,800}/gu).map((part, index) => ({
  name: `relay_about_${index}`,
  value: part.replaceAll('\\', '\\\\').replaceAll('"', '\\"'),
}));
const aboutDeclarations = aboutParts.map(({ name, value }) => `set $${name} "${value}";`).join('\n        ');
const aboutValue = aboutParts.map(({ name }) => `\${${name}}`).join('');
const edgeIp = process.env.MEI_TRUSTED_EDGE_IP || '';
if (edgeIp && !isIP(edgeIp)) throw new Error('MEI_TRUSTED_EDGE_IP must be a single proxy IP address');
const config = readFileSync('nginx.conf', 'utf8')
  .replace('@TRUSTED_EDGE@', edgeIp ? `set_real_ip_from ${edgeIp};\n    real_ip_header X-Real-IP;` : '')
  .replaceAll('@PUBLIC_ORIGIN@', origin.origin)
  .replaceAll('@PUBLIC_SCHEME@', origin.protocol.slice(0, -1))
  .replace('@ABOUT_DECLARATIONS@', () => aboutDeclarations)
  .replace('@DEFAULT_ABOUT@', () => aboutValue);

writeFileSync('default.conf', config);
