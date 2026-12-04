import { resolve } from 'node:path';

// Every context gets the same origin for reloads, with no network or file-URL storage dependency.
export async function serveOfflineEdition(context, file = 'dist/offline/POTIFY-A-Wonderful-High-Life.html') {
  const url = 'https://canopy-house.test/';
  await context.route(url, route => route.fulfill({ path: resolve(file), contentType: 'text/html' }));
  return url;
}
