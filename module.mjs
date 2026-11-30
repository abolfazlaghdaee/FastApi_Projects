// The app root: this deploys to Prisma Compute as the "fastapi-projects" project.
import { appRoot } from '@prisma/composer';
import { rawPostgres, variable } from '@prisma/composer-prisma-cloud';
import service from './service.mjs';

export default appRoot('fastapi-projects', ({ provision }) => {
  const db = provision(rawPostgres({ name: 'db' }));
  const secretKey = provision(variable.secret({ name: 'SECRET_KEY' })); // Signs the app's JWT auth tokens.
  const imagekitPrivateKey = provision(variable.secret({ name: 'IMAGEKIT_PRIVATE_KEY' })); // Uploads media to ImageKit.

  provision(service, { deps: { db }, input: { secretKey, imagekitPrivateKey } });
});
