# Automatic patch maintenance

Dependabot checks Composer dependencies every Monday at 04:00 Europe/Rome.
Only patch version updates are requested, grouped separately for production and
development dependencies. npm, GitHub Actions and the PHP matrix are outside this
configuration's scope. Security-update settings remain independent; only PRs
identified as Composer patches are eligible for automatic merging.

There is no committed composer.lock. `versioning-strategy: increase` makes in-range
patch updates visible as composer.json changes, raising the relevant minimum patch
requirement. Existing supported major ranges must remain compatible with the CI.
Production updates use `fix(deps)` and development updates use `chore(deps-dev)`;
only production fixes create a release on their own.

## One-time activation after merging this PR

1. Enable **Allow auto-merge** and squash merging in repository settings.
2. Protect `master`, require a pull request, require the **CI** status check,
   and require branches to be up to date. Configure required reviews deliberately:
   mandatory human reviews will also apply to maintenance PRs. Do not give the
   automation a protection bypass. Run CI once before selecting its check.
3. Create an Actions secret named **MAINTENANCE_TOKEN**. Use a fine-grained PAT
   limited to this repository with Contents and Pull requests read/write,
   Issues read/write (Release Please labels), and Administration read (protection
   checks). Its owner must be able to merge PRs, subject to branch protection.
   Alternatively use a GitHub App installation token with those permissions,
   generated at runtime instead of a static secret.
4. Allow GitHub Actions to create pull requests in repository Actions settings.
5. Verify the existing Packagist GitHub webhook/auto-update integration. This
   workflow creates Git tags and GitHub Releases; it does not configure Packagist.

A separate token is needed so release PRs run CI automatically and their merge
triggers the publication workflow. The Dependabot auto-merge workflow uses the token only for GitHub API calls
and only checks out the trusted base revision; it never executes PR code.
The required suite runs public invoice fixtures. To also run the existing private
invoice fixture on trusted PRs, set the repository variable
`RUN_PRIVATE_INVOICE_TESTS=true` and provide a valid `ENEL_INVOICE` Actions secret.
The current secret-backed fixture failed decoding on the hosted runners during
validation; it is therefore opt-in. Dependabot PRs always use public fixtures.
Missing tokens, protection or required CI cause automation to fail closed.

## Weekly releases

Every Monday at 08:00 UTC, Release Please prepares or updates one release PR from
Conventional Commits since the previous release. It updates CHANGELOG.md, VERSION
and .release-please-manifest.json. `workflow_dispatch` can run the same process
manually. VERSION starts at the existing tag 2.8.2; Composer still derives the
package version from tags and no composer.json version field is added.

Only an increment of exactly one patch is eligible for automatic merge, after CI.
Minor/major/prerelease PRs require manual review; their version is never forced to
a patch. Use `feat:` and breaking-change markers for changes that require those
versions. With no releasable commits, no release is created. Development-only
updates do not trigger a release. Changes that miss Monday's preparation are
included the following week. A release PR may merge later once its checks pass.

When the release PR merges, the manifest change triggers publication of the tag
and GitHub Release. Publication does not run from the weekly preparation step.
If publication fails after merge, rerun the failed push workflow in Actions before
preparing another release. Automatic merging never bypasses required checks or
reviews. The PHP support list and minimum runtime requirements are unchanged.
