/**
 * Created by Claude Code (after many iterations!), to try and explain why a
 * number of source files where being reported by Madge as being 'skipped'.
 *
 * We don't want Madge installed as part of this NX monorepo, so we first
 * install it locally but outside of this project:
 *
 * Install Madge into /tmp directory:
 *   mkdir -p /tmp/madge-runner && npm install madge --prefix /tmp/madge-runner --quiet
 *
 * Run this Madge debug script:
 *   NODE_PATH=/tmp/madge-runner/node_modules node madge-debug.cjs
 */

const madge = require('madge');

console.log('Scanning files for circular dependencies...');
madge('./', {
  fileExtensions: ['ts', 'js'],
  tsConfig: './tsconfig.json',
  excludeRegExp: [/(^|\/)dist\//, /^(lib|build|\.nx)\//],
}).then((res) => {
  const { skipped } = res.warnings();

  // Filter out expected/explainable skips
  const unexplained = skipped.filter((dep) => {
    if (!dep.includes('/')) return false; // bare modules like 'uuid'
    if (dep.endsWith('.js') && dep.startsWith('.')) return false; // relative .js imports from excluded dirs
    return true;
  });

  console.log('\nGENUINELY UNEXPLAINED SKIPS:');
  if (unexplained.length === 0) {
    console.log(`  ✅ None! All [${skipped.length}] skipped files are accounted for.`);
  } else {
    console.log(`  ⛔ Detected [${unexplained.length}] files that were skipped for unexplained reasons:`);
    unexplained.forEach((d) => console.log(`  ${d}`));
  }

  if (res.circular().length === 0) {
    console.log('\n✅ NO CIRCULAR DEPENDENCIES DETECTED!');
  } else {
    console.log(`\n⛔ [${res.circular().length}] CIRCULAR DEPENDENCIES ===`);
    console.log(res.circular());
  }
});
