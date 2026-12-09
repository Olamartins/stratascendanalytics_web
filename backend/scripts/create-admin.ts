import bcrypt from 'bcryptjs';
import { pool, query } from '../src/db/pool';

/**
 * Creates an admin user, or resets the password of an existing one (and makes it admin):
 *   npm run create-admin -- --email you@yourdomain.com --name Your Name
 * You are prompted for the password twice (shown as *). --password "..." also works but
 * leaves the password in your shell history, so prefer the prompt.
 */

/** Value of --flag: every word up to the next --flag (npm on Windows drops quotes around "Your Name"). */
function argValue(args: string[], flag: string): string | undefined {
  const i = args.indexOf(flag);
  if (i < 0) return undefined;
  const words: string[] = [];
  for (let j = i + 1; j < args.length && !args[j].startsWith('--'); j++) words.push(args[j]);
  return words.length ? words.join(' ') : undefined;
}

let pipedBuf = '';

/** Read a line from the keyboard, echoing * instead of the characters typed. */
function promptHidden(label: string): Promise<string> {
  const stdin = process.stdin;
  process.stdout.write(label);

  if (!stdin.isTTY) {
    // Piped input (e.g. CI): read one line as-is. pipedBuf keeps lines that arrived early.
    return new Promise((resolve) => {
      const takeLine = () => {
        const nl = pipedBuf.indexOf('\n');
        if (nl < 0) return false;
        const line = pipedBuf.slice(0, nl).replace(/\r$/, '');
        pipedBuf = pipedBuf.slice(nl + 1);
        process.stdout.write('\n');
        resolve(line);
        return true;
      };
      if (takeLine()) return;
      stdin.setEncoding('utf8');
      const onData = (chunk: string) => {
        pipedBuf += chunk;
        if (takeLine()) {
          stdin.off('data', onData);
          stdin.off('end', onEnd);
          stdin.pause();
        }
      };
      const onEnd = () => {
        stdin.off('data', onData);
        if (!takeLine()) fail('\nNo input. Nothing was changed.');
      };
      stdin.on('data', onData);
      stdin.once('end', onEnd);
      stdin.resume();
    });
  }

  return new Promise((resolve) => {
    let value = '';
    const finish = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      process.stdout.write('\n');
    };
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          finish();
          resolve(value);
          return;
        }
        if (ch === '\u0003') {
          // Ctrl+C
          finish();
          console.log('Cancelled.');
          process.exit(130);
        }
        if (ch === '\u007f' || ch === '\b') {
          if (value.length) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        if (ch >= ' ') {
          value += ch;
          process.stdout.write('*');
        }
      }
    };
    stdin.setEncoding('utf8');
    stdin.setRawMode(true);
    stdin.on('data', onData);
    stdin.resume();
  });
}

function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

async function main() {
  const args = process.argv.slice(2);
  const email = argValue(args, '--email')?.toLowerCase();
  const name = argValue(args, '--name') ?? 'Admin';
  let password = argValue(args, '--password');

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    fail('Usage: npm run create-admin -- --email you@yourdomain.com --name Your Name');
  }
  if (/@(example\.(com|org|net)|realemail\.com|yourdomain\.com)$/.test(email)) {
    fail(`"${email}" is the placeholder from the docs. Use your real email address.`);
  }

  if (!password) {
    console.log(`Setting the admin password for ${email}`);
    password = await promptHidden('Password (min 8 chars): ');
    if (password.length < 8) fail('Password must be at least 8 characters. Nothing was changed.');
    const again = await promptHidden('Repeat password: ');
    if (again !== password) fail('Passwords did not match. Nothing was changed.');
  } else if (password.length < 8) {
    fail('Password must be at least 8 characters. Nothing was changed.');
  }

  const hash = await bcrypt.hash(password, 10);
  const existing = await query<{ id: number }[]>('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    await query('UPDATE users SET password_hash = ?, role = ? WHERE email = ?', [hash, 'admin', email]);
    console.log(`Password reset for ${email} (role=admin). Sign in at /admin/login.`);
  } else {
    await query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [name, email, hash, 'admin']);
    console.log(`Created admin ${name} <${email}>. Sign in at /admin/login.`);
  }
  await pool.end();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
