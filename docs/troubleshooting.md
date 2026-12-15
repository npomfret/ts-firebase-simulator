# Troubleshooting

Identify which [test mode](../CONTRIBUTING.md) failed before reproducing.
For local unit failures run `mkdir -p tmp/logs` and
`npm run test:unit -- -t 'TEST NAME' >tmp/logs/unit-01.log 2>&1`
with the failing name and a fresh filename. Inspect the exit code and
first failed assertion. Confirm whether the original failure came from
the stub, the emulator or a live service. Integration commands can target
real Firebase data. Do not use the wipe script for diagnosis.

## Jenkins

Use controller SSH access and `python3 scripts/jenkins.py status` for the
`ts-firebase-simulator` folder. Match the revision with `python3 scripts/jenkins.py chain --build N`
using the Verify number. For a failed [leg](../Jenkinsfile), substitute its own
job and number in `python3 scripts/jenkins.py log --job JOB --build N --lines 80`
(copy in `tmp/jenkins/`). List reports with `python3 scripts/jenkins.py artifacts --job JOB --build N`.
