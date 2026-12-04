'use strict';

function isNextPatch(current, next) {
  const pattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  if (!pattern.test(current) || !pattern.test(next)) return false;
  const a = current.split('.').map(Number);
  const b = next.split('.').map(Number);
  return a[0] === b[0] && a[1] === b[1] && b[2] === a[2] + 1;
}

function patchChanges(before, after) {
  const changed = [];
  const packageContent = pkg => JSON.stringify(Object.fromEntries(
    Object.entries(pkg).filter(([key]) => key !== 'published-time')));
  const metadata = lock => Object.fromEntries(Object.entries(lock).filter(([key]) =>
    !['packages', 'packages-dev', 'plugin-api-version'].includes(key)));
  if (JSON.stringify(metadata(before)) !== JSON.stringify(metadata(after))) return null;
  for (const section of ['packages', 'packages-dev']) {
    const oldPackages = new Map((before[section] || []).map(pkg => [pkg.name, pkg]));
    const newPackages = after[section] || [];
    if (newPackages.length !== oldPackages.size) return null;
    for (const pkg of newPackages) {
      const old = oldPackages.get(pkg.name);
      if (!old) return null;
      if (old.version === pkg.version) {
        if (packageContent(old) !== packageContent(pkg)) return null;
        continue;
      }
      const version = value => /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value);
      const a = version(old.version);
      const b = version(pkg.version);
      if (!a || !b || a[1] !== b[1] || a[2] !== b[2] || Number(b[3]) <= Number(a[3])) return null;
      changed.push(pkg.name);
    }
  }
  return changed.length ? changed : null;
}

async function mergeDependabotPatches({ github, context, core }) {
  const repo = context.repo;
  const run = context.payload.workflow_run;
  let numbers;
  if (context.eventName === 'workflow_dispatch') {
    const number = Number(context.payload.inputs['pull-request']);
    if (!Number.isSafeInteger(number) || number < 1) throw new Error('Invalid PR number.');
    numbers = [number];
  } else {
    if (run?.event !== 'pull_request' || run.conclusion !== 'success') return;
    numbers = (run.pull_requests || []).map(pr => pr.number);
    if (!numbers.length) {
      const prs = await github.paginate(github.rest.repos.listPullRequestsAssociatedWithCommit,
        { ...repo, commit_sha: run.head_sha, per_page: 100 });
      numbers = prs.map(pr => pr.number);
    }
  }
  for (const number of [...new Set(numbers)]) {
    const { data: pr } = await github.rest.pulls.get({ ...repo, pull_number: number });
    if (pr.user.login !== 'dependabot[bot]' || pr.state !== 'open' || pr.draft ||
        pr.base.ref !== 'master' || pr.head.repo?.full_name !== pr.base.repo.full_name) continue;
    if (run && pr.head.sha !== run.head_sha) {
      core.notice(`PR #${number}: stale CI result, skipping.`);
      continue;
    }
    const { data: runs } = await github.rest.actions.listWorkflowRuns({ ...repo,
      workflow_id: 'run-tests.yml', event: 'pull_request', head_sha: pr.head.sha, per_page: 1 });
    const latest = runs.workflow_runs[0];
    if (!latest || latest.status !== 'completed' || latest.conclusion !== 'success') {
      core.notice(`PR #${number}: current CI has not passed, skipping.`);
      continue;
    }
    const files = await github.paginate(github.rest.pulls.listFiles,
      { ...repo, pull_number: number, per_page: 100 });
    if (files.length !== 1 || files[0].filename !== 'composer.lock' || files[0].status !== 'modified') {
      core.notice(`PR #${number}: only Composer lockfile patches are automatic.`);
      continue;
    }
    const readLock = async ref => {
      const { data } = await github.rest.repos.getContent({ ...repo, path: 'composer.lock', ref });
      return JSON.parse(Buffer.from(data.content, 'base64').toString('utf8'));
    };
    const patches = patchChanges(await readLock(pr.base.sha), await readLock(pr.head.sha));
    if (!patches) {
      core.notice(`PR #${number}: not a patch-only lockfile update, skipping.`);
      continue;
    }
    core.info(`PR #${number}: verified patches for ${patches.join(', ')}.`);
    await enableAutoMerge({ github, context, core, number, allowedFiles: ['composer.lock'] });
  }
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
  if (pr.mergeable_state === 'behind') {
    await github.rest.pulls.updateBranch({ ...repo, pull_number: number,
      expected_head_sha: pr.head.sha });
    core.info(`PR #${number}: updated from master; waiting for fresh CI.`);
    return;
  }
  if (pr.auto_merge) return;
  // Ready PRs can be merged immediately through the protected API. GitHub still
  // enforces required checks and the exact head SHA; no admin bypass is used.
  if (pr.mergeable_state === 'clean') {
    const { data: result } = await github.rest.pulls.merge({ ...repo,
      pull_number: number, sha: pr.head.sha, merge_method: 'squash' });
    if (!result.merged) throw new Error(`PR #${number}: protected merge failed.`);
    core.info(`PR #${number}: merged after required CI passed.`);
    return;
  }
  // Otherwise GitHub waits for required CI and enforces branch protection.
  await github.graphql(`mutation($id: ID!) {
    enablePullRequestAutoMerge(input: {pullRequestId: $id, mergeMethod: SQUASH}) {
      pullRequest { number }
    }
  }`, { id: pr.node_id });
}

module.exports = { isNextPatch, patchChanges, mergeDependabotPatches, enableAutoMerge };
