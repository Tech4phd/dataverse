import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const write = (path, content) => writeFileSync(new URL(path, import.meta.url), content);
const schema = 'const schema = ' + JSON.stringify(JSON.parse(read('src/schema.json'))).replaceAll('<', '\\u003c') + ';\n';
const validation = read('src/validation.js');
const deploymentUrl = process.env.PHD_DEPLOYMENT_URL || '';
if (deploymentUrl && !/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(deploymentUrl)) {
  throw new Error('PHD_DEPLOYMENT_URL must be a Google Apps Script web app URL.');
}
const client = 'const deploymentUrl = ' + JSON.stringify(deploymentUrl) + ';\n' + read('src/client.js');
const page = read('src/Index.html').replace('/* APPLICATION */', () => [schema, validation, client].join('\n'));
write('index.html', page);
write('apps-script/Index.html', page);
write('apps-script/Code.gs', [schema, validation, read('src/Server.gs')].join('\n'));
