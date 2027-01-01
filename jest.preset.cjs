// PMcB55: Apparently (according to Clause Code), it's more common to leave
// this config file using CommonJS, even after I've added 'type: module' to
// the monorepo root 'package.json'. Changing to:
//     import nxPreset from '@nx/jest/preset.js';
// ...fails too though, so reverted back to 'require()' and just renamed this
// file to be '.cts' instead of '.js'.
const nxPreset = require('@nx/jest/preset').default;

// We want the Jest tests to run against the real library source code (and not
// the already-compiled code in 'dist/' directories)
const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig.base.json');

module.exports = {
  ...nxPreset,
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, {
    prefix: `${__dirname}/`,
  }),

  testPathIgnorePatterns: ['/node_modules/', 'Generated/'],
  IS_REACT_ACT_ENVIRONMENT: true,
  slowTestTimeout: 30000,

  collectCoverage: true,
  coverageDirectory: './coverage',
  coverageReporters: ['text', 'cobertura', 'lcov'],
  coveragePathIgnorePatterns: ['Generated/'],
};
