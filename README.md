# if-ver - simple node version check


[![node](https://img.shields.io/node/v/if-ver.svg)](https://www.npmjs.com/package/if-ver)
[![npm test](https://github.com/markis/if-ver/actions/workflows/test.yml/badge.svg)](https://github.com/markis/if-ver/actions/workflows/test.yml)

## Description

Check installed node version against a requested version using a comparison operator.
The main purpose of this script is to make it easier to only run scripts if the node version is correct.
This is meant to be simple and have zero dependencies, so that it will be very exportable and versatile.

### Installation

The CLI and library support Node.js 0.6.0 and later with no runtime dependencies.
Run `node test.js` directly to check an older runtime without installing tools.
For development, `mise install` sets up the Node and hk versions pinned in `.config/mise.toml`; then run `npm ci` and `hk check --all` (prettier, eslint and `node test.js`, the same checks CI runs). `hk install` adds a pre-commit hook for the linters.

```
npm install if-ver --save-dev
```

```
yarn add if-ver --dev
```

## Usage

```bash
if-ver [comparison-operator] [release-version]
```

Use one to three decimal components with an optional leading `v`.
Missing components default to zero: `4.2` means `4.2.0`, not a wildcard.
Leading zeros, prerelease labels and build metadata are not accepted.
For the running Node.js executable only, suffixes are ignored:
`v22.0.0-rc.1` compares as `22.0.0`.

Exit status: 0 for true, 1 for false, 2 for invalid input.

The examples use a POSIX shell and skip the command on any nonzero status.
To propagate errors while skipping only a false comparison, use:

```sh
if if-ver -ge 22.2; then
  tsc
else
  status=$?
  [ "$status" -eq 1 ] || exit "$status"
fi
```

### package.json usage
```json
"scripts": {
  "test": "if-ver -ge 22 || exit 0; run-node-22-thing"
}
```

### Comparison operators:

Similar to the bash comparison operators:

  * -eq - is equal to
  * -ne - is not equal to
  * -gt - is greater than
  * -lt - is less than
  * -ge - is greater than or equal to
  * -le - is less than or equal to

## Examples:

  Only run eslint if node version is at least 22 (else do nothing):
  ```json
  "scripts": {
    "lint": "if-ver -ge 22 || exit 0; eslint *.js"
  }
  ```

  Only compile typescript if node version is at least 22.2 (else do nothing):
  ```json
  "scripts": {
    "build": "if-ver -ge 22.2 || exit 0; tsc"
  }
  ```

  Only run webpack if node version is (>= 22.3 && <24) || > 24.10 (else do nothing):
  ```json
  "scripts": {
    "build": "(if-ver -ge 22.3 && if-ver -lt 24) || if-ver -gt 24.10 || exit 0; webpack"
  }
  ```

  Only run rollup if node version is >= 20.12 (else do nothing):
  ```json
  "scripts": {
    "build": "if-ver -ge 20.12 || exit 0; rollup -c"
  }
  ```

## Publishing

Before the first release with this workflow, configure an npm trusted publisher
for the `if-ver` package: GitHub Actions, owner `markis`, repository `if-ver`,
workflow filename `publish.yml`, no environment. The workflow uses OIDC, not
an npm token. Push a `v<version>` tag matching `package.json` to publish after
lint and all runtime tests pass.
