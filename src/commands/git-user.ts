import { input } from '@inquirer/prompts';
import { Command, Flags } from '@oclif/core';
import * as commandExists from 'command-exists';
import { execFile } from 'node:child_process';
import * as os from 'node:os';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const git = (args: string[]) => execFileAsync('git', args, { encoding: 'utf8' });

export default class GitUser extends Command {
  public static description = 'set git user config';

  public static flags = {
    help: Flags.help({ char: 'h' }),
    global: Flags.boolean({ char: 'g' }),
    name: Flags.string({ char: 'n' }),
    email: Flags.string({ char: 'e' }),
  };

  public async run() {
    const { flags } = await this.parse(GitUser);

    let { name, email } = flags;

    const hasGit = commandExists.sync('git');

    if (!hasGit) {
      return this.error("Command 'git' not found");
    }

    if (!flags.global) {
      let isInGitRepo: boolean;

      try {
        const { stdout } = await git(['rev-parse', '--is-inside-work-tree']);
        isInGitRepo = stdout.trim() === 'true';
      } catch (err: unknown) {
        const stderr = (err as { stderr?: string }).stderr ?? '';
        if (stderr.startsWith('fatal: not a git repository')) {
          isInGitRepo = false;
        } else {
          return this.error('Unknown error while detecting git repository');
        }
      }

      if (!isInGitRepo) {
        return this.error('Not in a git repository');
      }
    }

    if (!name) {
      name = await input({
        message: 'Name',
        default: os.userInfo().username,
      });
    }

    if (!email) {
      const emailRegex =
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      email = await input({
        message: 'Email',
        validate: (value) => emailRegex.test(value),
      });
    }

    if (!name || !email) {
      return this.error('Somehow we still missed your name');
    }

    const scope = flags.global ? ['--global'] : [];

    await git(['config', ...scope, 'user.name', name]);
    await git(['config', ...scope, 'user.email', email]);

    this.log(`\nSuccessfully set your ${flags.global ? 'global' : 'local'} git config!`);
  }
}
