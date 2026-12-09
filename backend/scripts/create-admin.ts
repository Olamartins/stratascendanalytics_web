import readline from 'node:readline';
import bcrypt from 'bcryptjs';
import { pool, query } from '../src/db/pool';
import { slugify } from '../src/utils/slugify';

/**
 * Creates or resets an admin user:
 *   npm run create-admin -- --email you@example.com --name "Your Name"
 * You are prompted for the password (input hidden). --password "..." also works but
 * leaves the password in your shell history, so prefer the prompt.
 */
/** Prompt for a value without echoing it to the terminal. */
function promptHidden(label: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: { write: (s: string) => void } };
    let muted = false;
    out._writeToOutput = (s: string) => {
      if (!muted) out.output.write(s);
    };
    rl.question(label, (answer) => {
      out.output.write('\n');
      rl.close();
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };

  const email = (get('--email') ?? 'admin@stratascendanalytics.com').toLowerCase();
  const name = get('--name') ?? 'Admin';
  let password = get('--password');

  if (!password) {
    password = await promptHidden('Password (min 8 chars): ');
  }
  if (!password || password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);
  const existing = await query<{ id: number }[]>('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    await query('UPDATE users SET password_hash = ?, role = ? WHERE email = ?', [hash, 'admin', email]);
    console.log(`Updated existing user ${email} (role=admin).`);
  } else {
    await query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [
      name,
      email,
      hash,
      'admin',
    ]);
    console.log(`Created admin user ${email}. Slug-safe name: ${slugify(name)}`);
  }
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
