/**
 * Regenerates src/generated/* from spec/openapi.json.
 *
 * Run with `npm run generate` from the repo root. It installs this directory's
 * own dependencies first: openapi-typescript needs TypeScript 5's JS API,
 * which the TypeScript 7 used by the SDK no longer ships.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';
import {
  buildOperationsTable,
  renderOperationsModule,
  renderSchemasModule,
  type Spec,
} from './operations-meta.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const specPath = `${root}spec/openapi.json`;
const outDir = `${root}src/generated/`;

const spec = JSON.parse(readFileSync(specPath, 'utf8')) as Spec;

const ast = await openapiTS(structuredClone(spec) as unknown as Parameters<typeof openapiTS>[0], {
  defaultNonNullable: false,
  // Free-form objects (`apply_fields`, `ping_fields`, SDK params) hold arbitrary
  // keys; without this they become Record<string, never>, which can't be read.
  emptyObjectsUnknown: true,
  silent: true,
});
const header = '// Generated from spec/openapi.json by tools/codegen/generate.ts. Do not edit.\n\n';
writeFileSync(`${outDir}openapi.ts`, header + astToString(ast));

const table = buildOperationsTable(spec);
writeFileSync(`${outDir}operations.ts`, renderOperationsModule(table));
writeFileSync(`${outDir}schemas.ts`, renderSchemasModule(spec));

execFileSync(`${root}node_modules/.bin/biome`, ['format', '--write', outDir], {
  cwd: root,
  stdio: ['ignore', 'ignore', 'inherit'],
});

const schemaCount = Object.keys(spec.components?.schemas ?? {}).length;
console.log(
  `Generated src/generated/: ${Object.keys(table).length} operations, ${schemaCount} schemas.`,
);
