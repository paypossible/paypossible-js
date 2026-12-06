/**
 * A consumer logs in without a password: a one-time passcode is emailed to
 * them, they type it in, and it's exchanged for a JWT that the client then
 * refreshes automatically.
 *
 *   npm run build
 *   node examples/consumer-otp-login.ts ann@example.com
 *
 * Talks to staging unless PAYPOSSIBLE_BASE_URL is set. Read-only apart from the
 * passcode itself.
 */
import { createInterface } from 'node:readline/promises';
import { isAPIError, PayPossible, ValidationError } from '@paypossible/sdk';

const email = process.argv[2];
if (email === undefined) {
  console.error('Usage: node examples/consumer-otp-login.ts <email>');
  process.exit(1);
}

// No credentials: the passcode endpoints reject requests that carry any.
const anonymous = new PayPossible({
  baseUrl: process.env.PAYPOSSIBLE_BASE_URL ?? PayPossible.STAGING_URL,
});

const otp = await anonymous.otp.create({ email });
console.log(`Passcode sent by ${otp.channel}.`);

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const code = (await prompt.question('Passcode: ')).trim();
prompt.close();

let jwt: string;
try {
  ({ token: jwt } = await anonymous.otp.verify(otp.id, { code }));
} catch (error) {
  if (error instanceof ValidationError && error.hasCode('otp_invalid', 'code')) {
    console.error('That passcode is wrong.');
    process.exit(1);
  }
  if (error instanceof ValidationError && error.hasCode('otp_expired', 'code')) {
    console.error('That passcode has expired or was already used; request a new one.');
    process.exit(1);
  }
  if (isAPIError(error, 'throttled')) {
    console.error('Too many attempts; wait a minute.');
    process.exit(1);
  }
  throw error;
}

// JWTs last an hour; autoRefresh renews them shortly before they expire, for up
// to seven days after login. Persist refreshed tokens if your app restarts.
const consumer = anonymous.withAuth({
  type: 'jwt',
  token: jwt,
  autoRefresh: true,
  onTokenRefreshed: () => console.log('(token refreshed)'),
});

const me = await consumer.users.getMe();
console.log(`Logged in as ${me.username}.`);
