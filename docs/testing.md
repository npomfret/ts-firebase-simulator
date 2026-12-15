# Testing

Start with `npm run test:unit`. Use [the emulator procedure](../CONTRIBUTING.md)
for `npm run test:with-emulator` only after checking the target. If service
account credentials are present, even this command can run against real
Firebase data. For emulator-only coverage use an isolated checkout without
those credentials. Jenkins integration uses real Firebase. Check the [Jenkins leg](../Jenkinsfile) and
[its reports](troubleshooting.md) for the same test mode and revision.
