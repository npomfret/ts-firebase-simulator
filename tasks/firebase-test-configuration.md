# Migrate Firebase test configuration

The compatibility harness selects credentials and bucket from environment or a
root key path, contrary to explicit file configuration and `secrets/` links.
Migrate those boundaries, scripts, CI and contributor instructions together.
Current real-mode tests guard the designated test project and bucket, but that
does not replace the configuration migration.
