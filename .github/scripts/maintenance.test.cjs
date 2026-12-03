const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isNextPatch, enableAutoMerge } = require('./maintenance.cjs');

function fixture({ next = '2.8.3', strict = true, contexts = ['CI'], files = ['CHANGELOG.md', 'VERSION', '.release-please-manifest.json'], author = 'dependabot[bot]', autoMerge = false, composerChanged = false } = {}) {
  const mutations = [];
  const pr = { state: 'open', draft: false, node_id: 'PR_test', user: { login: author },
    auto_merge: autoMerge ? {} : null,
    base: { ref: 'master', sha: 'base', repo: { full_name: 'owner/repo' } },
    head: { sha: 'head', repo: { full_name: 'owner/repo' } } };
  const github = {
    rest: {
      pulls: { get: async () => ({ data: pr }), listFiles: 'files' },
      repos: {
        getBranchProtection: async () => ({ data: { required_status_checks: { strict, contexts } } }),
        getContent: async ({ path, ref }) => {
          let content;
          if (path === 'VERSION') content = next;
          else if (path === 'composer.json') content = JSON.stringify({ require: { example: composerChanged && ref === 'head' ? '^2' : '^1' } });
          else content = JSON.stringify({ '.': ref === 'base' ? '2.8.2' : next });
          return { data: { content: Buffer.from(content).toString('base64') } };
        }
      }
    },
    paginate: async () => files.map(filename => ({ filename, status: 'modified' })),
    graphql: async query => mutations.push(query)
  };
  const args = { github, context: { repo: { owner: 'owner', repo: 'repo' } },
    core: { notice() {} }, number: 1, release: true,
    allowedFiles: ['CHANGELOG.md', 'VERSION', '.release-please-manifest.json', 'composer.json'] };
  return { args, mutations, pr };
}

test('only the next stable patch qualifies', () => {
  assert.equal(isNextPatch('2.8.2', '2.8.3'), true);
  for (const version of ['2.8.2', '2.8.4', '2.9.0', '3.0.0', '2.8.3-beta.1', 'v2.8.3', '02.8.3']) {
    assert.equal(isNextPatch('2.8.2', version), false, version);
  }
});

test('patch releases enable protected squash auto-merge', async () => {
  const { args, mutations } = fixture();
  await enableAutoMerge(args);
  assert.equal(mutations.length, 1);
  assert.match(mutations[0], /enablePullRequestAutoMerge/);
});

test('minor releases stay manual and revoke existing auto-merge', async () => {
  const { args, mutations } = fixture({ next: '2.9.0', autoMerge: true });
  await enableAutoMerge(args);
  assert.equal(mutations.length, 1);
  assert.match(mutations[0], /disablePullRequestAutoMerge/);
});

test('missing or non-strict CI protection prevents merging', async () => {
  for (const options of [{ strict: false }, { contexts: [] }]) {
    const { args, mutations } = fixture(options);
    await assert.rejects(enableAutoMerge(args), /must require CI/);
    assert.equal(mutations.length, 0);
  }
});

test('unrelated changed files and changed dependencies block release auto-merge', async () => {
  for (const options of [{ files: ['src/Example.php'] }, { files: ['composer.json'], composerChanged: true }]) {
    const { args, mutations } = fixture(options);
    await assert.rejects(enableAutoMerge(args));
    assert.equal(mutations.length, 0);
  }
});

test('dependency auto-merge requires Dependabot and composer.json only', async () => {
  const ok = fixture({ files: ['composer.json'] });
  await enableAutoMerge({ ...ok.args, release: false, allowedFiles: ['composer.json'] });
  assert.equal(ok.mutations.length, 1);
  const bad = fixture({ files: ['composer.json'], author: 'someone' });
  await assert.rejects(enableAutoMerge({ ...bad.args, release: false }), /Only Dependabot/);
  assert.equal(bad.mutations.length, 0);
});

test('draft and fork PRs cannot be auto-merged', async () => {
  for (const fork of [true, false]) {
    const f = fixture();
    if (fork) f.pr.head.repo.full_name = 'someone/fork';
    else f.pr.draft = true;
    await assert.rejects(enableAutoMerge(f.args), /open, same-repository/);
    assert.equal(f.mutations.length, 0);
  }
});

test('already enabled patch auto-merge is idempotent', async () => {
  const { args, mutations } = fixture({ autoMerge: true });
  await enableAutoMerge(args);
  assert.equal(mutations.length, 0);
});
