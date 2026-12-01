# whiteboards-cli

Whiteboards CLI Utility

[![oclif](https://img.shields.io/badge/cli-oclif-brightgreen.svg)](https://oclif.io)
[![Version](https://img.shields.io/npm/v/whiteboards-cli.svg)](https://npmjs.org/package/whiteboards-cli)
[![Downloads/week](https://img.shields.io/npm/dw/whiteboards-cli.svg)](https://npmjs.org/package/whiteboards-cli)
[![License](https://img.shields.io/npm/l/whiteboards-cli.svg)](https://github.com/whiteboards/whiteboards-cli/blob/master/package.json)

<!-- toc -->
* [whiteboards-cli](#whiteboards-cli)
* [Usage](#usage)
* [Commands](#commands)
<!-- tocstop -->

# Usage

<!-- usage -->
```sh-session
$ npm install -g whiteboards-cli
$ wbds COMMAND
running command...
$ wbds (--version)
whiteboards-cli/0.4.1 darwin-arm64 node-v26.13.0
$ wbds --help [COMMAND]
USAGE
  $ wbds COMMAND
...
```
<!-- usagestop -->

# Commands

<!-- commands -->
* [`wbds git-user`](#wbds-git-user)
* [`wbds help [COMMAND]`](#wbds-help-command)

## `wbds git-user`

set git user config

```
USAGE
  $ wbds git-user [-h] [-g] [-n <value>] [-e <value>]

FLAGS
  -e, --email=<value>
  -g, --global
  -h, --help           Show CLI help.
  -n, --name=<value>

DESCRIPTION
  set git user config
```

_See code: [src/commands/git-user.ts](https://github.com/whiteboards/whiteboards-cli/blob/v0.4.1/src/commands/git-user.ts)_

## `wbds help [COMMAND]`

Display help for wbds.

```
USAGE
  $ wbds help [COMMAND...] [-n]

ARGUMENTS
  [COMMAND...]  Command to show help for.

FLAGS
  -n, --nested-commands  Include all nested commands in the output.

DESCRIPTION
  Display help for wbds.
```

_See code: [@oclif/plugin-help](https://github.com/oclif/plugin-help/blob/6.3.0/src/commands/help.ts)_
<!-- commandsstop -->
