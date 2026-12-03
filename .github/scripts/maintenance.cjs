'use strict';

function isNextPatch(current, next) {
  const pattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  if (!pattern.test(current) || !pattern.test(next)) return false;
  const a = current.split('.').map(Number);
  const b = next.split('.').map(Number);
  return a[0] === b[0] && a[1] === b[1] && b[2] === a[2] + 1;
}

async function enableAutoMerge({ github, context, core, number, allowedFiles, release = false }) {
  const repo = context.repo;
  const { data: pr } = await github.rest.pulls.get({ ...repo, pull_number: number });
  if (pr.state !== 'open' || pr.draft || pr.base.ref !== 'master' ||
      pr.head.repo?.full_name !== pr.base.repo.full_name) {
    throw new Error('Expected an open, same-repository PR targeting master.');
  }
  // Fail closed on missing protection or insufficient token permissions.
  const { data: protection } = await github.rest.repos.getBranchProtection({ ...repo, branch: pr.base.ref });
  const checks = protection.required_status_checks;
  const required = [...(checks?.contexts || []), ...(checks?.checks || []).map(check => check.context)];
  if (!checks?.strict || !required.includes('CI')) {
    throw new Error('master must require CI and require branches to be up to date.');
  }
  const files = await github.paginate(github.rest.pulls.listFiles, { ...repo, pull_number: number, per_page: 100 });
  if (!files.length || files.some(file => !allowedFiles.includes(file.filename) || file.status !== 'modified')) {
    throw new Error('PR changes files outside the automatic maintenance scope.');
  }
  const read = async (path, ref) => {
    const { data } = await github.rest.repos.getContent({ ...repo, path, ref });
    return Buffer.from(data.content, 'base64').toString('utf8');
  };
  if (release) {
    const current = JSON.parse(await read('.release-please-manifest.json', pr.base.sha));
    const next = JSON.parse(await read('.release-please-manifest.json', pr.head.sha));
    if (!isNextPatch(current['.'], next['.'])) {
      if (pr.auto_merge) {
        await github.graphql(`mutation($id: ID!) {
          disablePullRequestAutoMerge(input: {pullRequestId: $id}) { pullRequest { number } }
        }`, { id: pr.node_id });
      }
      core.notice('Minor, major or prerelease: manual review required.');
      return;
    }
    if ((await read('VERSION', pr.head.sha)).trim() !== next['.']) {
      throw new Error('VERSION and release manifest disagree.');
    }
    const before = JSON.parse(await read('composer.json', pr.base.sha));
    const after = JSON.parse(await read('composer.json', pr.head.sha));
    if (JSON.stringify(before) !== JSON.stringify(after)) {
      throw new Error('A release PR must not change Composer dependencies.');
    }
  } else if (pr.user.login !== 'dependabot[bot]') {
    throw new Error('Only Dependabot dependency PRs may be auto-merged.');
  }
  if (pr.auto_merge) return;
  // GitHub waits for required CI and enforces branch protection; never bypass it.
  await github.graphql(`mutation($id: ID!) {
    enablePullRequestAutoMerge(input: {pullRequestId: $id, mergeMethod: SQUASH}) {
      pullRequest { number }
    }
  }`, { id: pr.node_id });
}

module.exports = { isNextPatch, enableAutoMerge };
