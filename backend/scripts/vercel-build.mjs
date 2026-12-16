// Build step on Vercel. Only production deployments change the database, so a preview of
// unfinished work cannot migrate live data.
import { execSync } from 'node:child_process';

const run = (command) => execSync(command, { stdio: 'inherit' });
run('npx nest build -p tsconfig.vercel.json');
if (process.env.VERCEL_ENV === 'production') run('npm run db:deploy');
else console.log('Not a production deployment: database migrations were skipped.');
