// Builds /experience as plain files that any page can load.
// Usage: node scripts/build-experience.mjs [output folder]
import { build } from 'esbuild';
import { cp, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const app = path.join(root, 'src/experience-app');
const outdir = path.resolve(
  process.argv[2] ?? path.join(root, 'public/experience-app')
);

const inlineImages = {
  name: 'inline-images',
  setup(b) {
    b.onResolve({ filter: /^\/experience\/.*\.svg$/ }, (args) => ({
      path: path.join(root, 'public', args.path),
    }));
    b.onLoad(
      { filter: /src\/experience-app\/components\/.*\.tsx?$/ },
      async (args) => {
        let code = await readFile(args.path, 'utf8');
        for (const [quoted, file] of code.matchAll(
          /'(\/experience\/[^']+\.svg)'/g
        )) {
          const svg = await readFile(path.join(root, 'public', file));
          code = code.replaceAll(
            quoted,
            `'data:image/svg+xml;base64,${svg.toString('base64')}'`
          );
        }
        return {
          contents: code,
          loader: args.path.endsWith('x') ? 'tsx' : 'ts',
        };
      }
    );
  },
};

const result = await build({
  entryPoints: { app: path.join(app, 'entry.tsx') },
  outdir,
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  jsx: 'automatic',
  metafile: true,
  chunkNames: 'chunk-[hash]',
  tsconfig: path.join(root, 'tsconfig.json'),
  alias: {
    'next/dynamic': path.join(app, 'next-dynamic.tsx'),
    'next/link': path.join(app, 'next-link.tsx'),
    'next/navigation': path.join(app, 'next-navigation.ts'),
  },
  loader: { '.svg': 'dataurl' },
  define: {
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_BASE_URL': '"https://iphoneduo.io"',
    'process.env.VERCEL_ENV': '"production"',
  },
  plugins: [inlineImages],
});
await cp(path.join(app, 'media'), path.join(outdir, 'media'), {
  recursive: true,
});
for (const [file, { bytes }] of Object.entries(result.metafile.outputs))
  console.log(path.basename(file), bytes);
