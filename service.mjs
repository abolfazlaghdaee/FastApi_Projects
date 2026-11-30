// The MediaLoop app as a Prisma Compute service: it depends on the app's
// Postgres database and reads its secrets through its input schema.
import { compute, rawPostgres } from '@prisma/composer-prisma-cloud';
import nodeBuild from '@prisma/composer/node';
import { type } from 'arktype';
import { secretString } from '@prisma/composer/arktype';

export default compute({
  name: 'web',
  deps: { db: rawPostgres() },
  build: nodeBuild({ module: import.meta.url, dir: './dist', entry: './server.mjs' }),
  input: type({
    secretKey: secretString(),
    'imagekitPrivateKey?': secretString(),
  }),
});
