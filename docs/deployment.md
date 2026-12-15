# Deployment

[Project rules](../AGENTS.md) forbid publishing. The
[release reference](../RELEASING.md) describes maintainer operations.
The `release:patch`, `release:minor` and `release:major` scripts all
publish and are outside agent delivery.

For local readiness run `npm run build:check` and inspect the
[CI evidence](troubleshooting.md) for the intended revision. For an incomplete
release, record the version, Git tag and published state for the maintainer.
Do not retry a publish or change a release tag.
