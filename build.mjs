import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const write = (path, content) => writeFileSync(new URL(path, import.meta.url), content);
const schema = 'const schema = ' + JSON.stringify(JSON.parse(read('src/schema.json'))).replaceAll('<', '\\u003c') + ';\n';
const validation = read('src/validation.js');
const deploymentUrl = process.env.PHD_DEPLOYMENT_URL || JSON.parse(read('deployment.json')).appsScriptUrl;
if (deploymentUrl && !/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?(?:macros\/)?s\/[\w-]+\/exec$/.test(deploymentUrl)) {
  throw new Error('PHD_DEPLOYMENT_URL must be a Google Apps Script web app URL.');
}
const client = 'const deploymentUrl = ' + JSON.stringify(deploymentUrl) + ';\n' + read('src/client.js');
const page = read('src/Index.html').replace('/* APPLICATION */', () => [schema, validation, client].join('\n'));
write('index.html', page);
write('apps-script/Index.html', page);
// Apps Script lacks timers. The server uses bcrypt's synchronous API only.
const bcryptServer = read('src/vendor/bcrypt.cjs')
  .replace(': setTimeout;', ': function () { throw new Error("Async bcrypt is unavailable in Apps Script."); };')
  .replace(/[ \t]+$/gm, '');
write('apps-script/Code.gs', [bcryptServer, schema, validation, read('src/Auth.gs'), read('src/Server.gs')].join('\n'));
