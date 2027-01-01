import nx from '@nx/eslint-plugin';
import jsoncParser from 'jsonc-eslint-parser';

const infraPackages = [
  '@nestjs/*',
  'typeorm',
  'pg',
  'ioredis',
  'bullmq',
  'kafkajs',
  '@aws-sdk/*',
  '@grpc/*',
  'rxjs',
];

const dependencyCheckIgnoredFiles = [
  '{projectRoot}/eslint.config.mjs',
  '{projectRoot}/jest.config.cts',
  '{projectRoot}/jest.integration.config.cts',
  '{projectRoot}/webpack.config.js',
  '{projectRoot}/vite.config.mts',
  '{projectRoot}/**/*.spec.ts',
  '{projectRoot}/**/*.spec.tsx',
  '{projectRoot}/src/**/testing/**',
];

const runtimeOnlyPackages = ['tslib', 'reflect-metadata'];

// Nur per CSS-@import genutzt (Theme der UI-Lib); @nx/dependency-checks liest kein CSS.
const cssOnlyPackages = [
  'shadcn',
  'tw-animate-css',
  '@fontsource-variable/inter',
];

// Apps brauchen diese Pakete zur Laufzeit (Treiber, Nest-Plattform, Peers), ohne sie direkt zu importieren.
const appRuntimePackages = [
  ...runtimeOnlyPackages,
  '@nestjs/core',
  '@nestjs/platform-express',
  '@nestjs/microservices',
  '@grpc/grpc-js',
  'rxjs',
  'express',
  'pg',
  'ioredis',
  'typeorm',
];

const dependencyChecks = (files, ignoredDependencies) => ({
  files,
  languageOptions: { parser: jsoncParser },
  rules: {
    '@nx/dependency-checks': [
      'error',
      {
        // Libs sind nicht buildable (nur typecheck), daher typecheck als Bezugs-Target für alle Projekte.
        buildTargets: ['typecheck'],
        checkMissingDependencies: true,
        checkObsoleteDependencies: true,
        checkVersionMismatches: true,
        includeTransitiveDependencies: false,
        ignoredFiles: dependencyCheckIgnoredFiles,
        ignoredDependencies,
      },
    ],
  },
});

const workspaceConfig = [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  { ignores: ['**/dist', 'libs/contracts/grpc/src/generated/**'] },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { varsIgnorePattern: '^_' },
      ],
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: false,
          allow: ['^#(components|hooks|lib)/'],
          depConstraints: [
            // ── Schichten ───────────────────────────────
            {
              sourceTag: 'type:types',
              onlyDependOnLibsWithTags: ['type:types'],
            },
            {
              sourceTag: 'type:domain',
              onlyDependOnLibsWithTags: ['type:domain', 'type:types'],
              bannedExternalImports: infraPackages,
            },
            {
              sourceTag: 'type:application',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:application',
                'type:types',
              ],
              bannedExternalImports: infraPackages,
            },
            {
              sourceTag: 'type:infrastructure',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:application',
                'type:infrastructure',
                'type:contracts',
                'type:types',
              ],
            },
            {
              sourceTag: 'type:api',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:application',
                'type:contracts',
                'type:api',
                'type:types',
              ],
            },
            {
              sourceTag: 'type:contracts',
              onlyDependOnLibsWithTags: ['type:contracts', 'type:types'],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: ['type:ui', 'type:types'],
            },
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:application',
                'type:infrastructure',
                'type:api',
                'type:contracts',
                'type:ui',
                'type:state',
                'type:feature',
                'type:types',
              ],
            },

            {
              sourceTag: 'type:state',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:state',
                'type:types',
              ],
            },
            {
              sourceTag: 'type:web-application',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:infrastructure',
                'type:state',
                'type:web-application',
                'type:types',
              ],
            },
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: [
                'type:domain',
                'type:web-application',
                'type:state',
                'type:feature',
                'type:ui',
                'type:types',
              ],
            },

            // ── Service-Grenzen ─────────────────────────
            {
              sourceTag: 'scope:types',
              onlyDependOnLibsWithTags: ['scope:types'],
            },
            {
              sourceTag: 'scope:blog',
              onlyDependOnLibsWithTags: [
                'scope:blog',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:moderation',
              onlyDependOnLibsWithTags: [
                'scope:moderation',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:gateway',
              onlyDependOnLibsWithTags: [
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared', 'scope:types'],
            },
            {
              sourceTag: 'scope:contracts',
              onlyDependOnLibsWithTags: ['scope:contracts', 'scope:types'],
            },
            {
              sourceTag: 'scope:cronjob',
              onlyDependOnLibsWithTags: [
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:security',
              onlyDependOnLibsWithTags: [
                'scope:security',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:audit',
              onlyDependOnLibsWithTags: [
                'scope:audit',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:twitch-bot',
              onlyDependOnLibsWithTags: [
                'scope:twitch-bot',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:twitch',
              onlyDependOnLibsWithTags: [
                'scope:twitch',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:shortener',
              onlyDependOnLibsWithTags: [
                'scope:shortener',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:publisher',
              onlyDependOnLibsWithTags: [
                'scope:publisher',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:youtube',
              onlyDependOnLibsWithTags: [
                'scope:youtube',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:instagram',
              onlyDependOnLibsWithTags: [
                'scope:instagram',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:tiktok',
              onlyDependOnLibsWithTags: [
                'scope:tiktok',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:webhook',
              onlyDependOnLibsWithTags: [
                'scope:webhook',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:foodfolio',
              onlyDependOnLibsWithTags: [
                'scope:foodfolio',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:openfoodfacts',
              onlyDependOnLibsWithTags: [
                'scope:openfoodfacts',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:bring',
              onlyDependOnLibsWithTags: [
                'scope:bring',
                'scope:contracts',
                'scope:shared',
                'scope:types',
              ],
            },
            {
              sourceTag: 'scope:admin',
              onlyDependOnLibsWithTags: [
                'scope:admin',
                'scope:blog',
                'scope:shared',
                'scope:types',
              ],
            },

            // ── Plattformen ─────────────────────────────
            {
              sourceTag: 'platform:web',
              onlyDependOnLibsWithTags: ['platform:web', 'scope:types'],
            },
          ],
        },
      ],
    },
  },
  // Patterns gelten relativ zur geladenen Projekt-Config, daher **/package.json statt libs/** bzw. apps/*.
  dependencyChecks(
    ['**/package.json'],
    [...runtimeOnlyPackages, ...cssOnlyPackages],
  ),
];

export const appConfig = [
  ...workspaceConfig,
  dependencyChecks(['**/package.json'], appRuntimePackages),
];

export default workspaceConfig;
