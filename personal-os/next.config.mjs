import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
/** Statični export: prototip nima strežniške kode. basePath za GitHub Pages: NEXT_PUBLIC_BASE_PATH=/dashboard/personal-os */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export default {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
  webpack: (config) => { config.resolve.alias['@'] = root; return config; },
};
