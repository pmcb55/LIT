/*
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

import baseConfig from '../../eslint.config.mjs';

export default [
  { ignores: ['**/Generated/**'] },
  ...baseConfig,
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs,ts,cts,mts}'],
          ignoredDependencies: ["@pmcb55/lit-vocab-util"]
        },
      ],
    },
    languageOptions: {
      parser: await import('jsonc-eslint-parser'),
    },
  },
];
