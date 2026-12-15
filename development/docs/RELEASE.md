# Releasing the site

The site is published only by a release. A push to `master` runs the checks (`.github/workflows/ci.yml`) and publishes nothing. The flow is the same as in Domus.

## Ask for a release

Start the subject of a commit on `master` with a marker:

| Marker | From | To |
| --- | --- | --- |
| `!alpha` | nothing released | `0.0.1-alpha.1` |
| `!alpha` | `0.0.1-alpha.1` | `0.0.1-alpha.2` |
| `!beta` | `0.0.1-alpha.3` | `0.0.1-beta.1` |
| `!stable` | `0.0.1-beta.2` | `0.0.1` |
| `!fix` | `1.4.2` | `1.4.3` |
| `!feat` | `1.4.2` | `1.5.0` |
| `!major` | `1.4.2` | `2.0.0` |
| `!patch` | `0.0.2` | `0.0.2`: deploy the released version again |

Example: `!alpha: Rust sections 9 to 11`. A marker counts only at the start of the subject. When one push carries several, the strongest wins: `major`, `feat`, `fix`, `stable`, `beta`, `alpha`, `patch`. You can also run the Release workflow by hand and choose the marker.

## What happens

1. **Release PR.** `.github/workflows/release.yml` works out the version with `scripts/release-version.mjs`, writes it into `package.json` with `scripts/set-version.mjs`, adds a `CHANGELOG.md` entry from the commit subjects since the last tag, and opens the PR `chore(release): vX`. Nothing is published yet. Edit the CHANGELOG in that branch if it reads badly.
2. **Merge it.** The merge changes the version in `package.json`, and that is what releases: the workflow runs the tests, the lesson linter and the build, deploys `dist` to GitHub Pages at https://learn.aiyu.co.in, then makes the tag `vX` and a GitHub Release with the CHANGELOG entry as notes. Versions with `-alpha` or `-beta` are marked as pre-releases.

Closing the PR releases nothing.

## The version

`package.json` `version` is the released version. It changes only through the release PR. Tags are `v` plus that version. Check the version maths with `pnpm release:check`.

## When it fails

- No PR appears: the repository must allow GitHub Actions to create pull requests (Settings, Actions, General), or have a `RELEASE_TOKEN` secret.
- The deploy failed: run the Release workflow by hand with mode `release`. The tag and the Release are made only after a deploy succeeds, so nothing is half done.
