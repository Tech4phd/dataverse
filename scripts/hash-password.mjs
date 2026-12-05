import { readFileSync } from 'node:fs';
import bcrypt from '../src/vendor/bcrypt.cjs';

const password = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
if (password.length < 12 || bcrypt.truncates(password)) {
  process.stderr.write('Use at least 12 characters and at most 72 UTF-8 bytes.\n');
  process.exitCode = 1;
} else {
  process.stdout.write(bcrypt.hashSync(password, 12) + '\n');
}
