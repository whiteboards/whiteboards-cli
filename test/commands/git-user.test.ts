import { runCommand } from '@oclif/test';
import { expect } from 'chai';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');

const gitConfig = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['config', ...args], { cwd, encoding: 'utf8' }).trim();

describe('git-user', () => {
  const originalCwd = process.cwd();
  const envKeys = ['GIT_CONFIG_GLOBAL', 'GIT_CONFIG_NOSYSTEM', 'GIT_CEILING_DIRECTORIES'] as const;
  const originalEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  let tmp: string;
  let globalConfig: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), 'wbds-test-'));
    // Keep git away from the real user's global and system config.
    globalConfig = join(tmp, 'gitconfig');
    writeFileSync(globalConfig, '');
    process.env.GIT_CONFIG_GLOBAL = globalConfig;
    process.env.GIT_CONFIG_NOSYSTEM = '1';
    process.env.GIT_CEILING_DIRECTORIES = tmp;
  });

  afterEach(() => {
    process.chdir(originalCwd);
    for (const key of envKeys) {
      if (originalEnv[key] === undefined) delete process.env[key];
      else process.env[key] = originalEnv[key];
    }
    rmSync(tmp, { recursive: true, force: true });
  });

  it('is listed in the root help', async () => {
    const { stdout } = await runCommand(['--help'], { root });
    expect(stdout).to.contain('git-user');
    expect(stdout).to.contain('set git user config');
  });

  it('prints its own help', async () => {
    const { stdout } = await runCommand(['git-user', '--help'], { root });
    expect(stdout).to.contain('--global');
    expect(stdout).to.contain('--name');
    expect(stdout).to.contain('--email');
  });

  it('errors outside a git repository', async () => {
    const dir = join(tmp, 'not-a-repo');
    execFileSync('mkdir', [dir]);
    process.chdir(dir);
    const { error } = await runCommand(['git-user', '-n', 'Ada', '-e', 'ada@example.com'], {
      root,
    });
    expect(error?.message).to.equal('Not in a git repository');
  });

  it('sets the local git config inside a repository', async () => {
    const repo = join(tmp, 'repo');
    execFileSync('git', ['init', '-q', repo]);
    process.chdir(repo);

    const { stdout, error } = await runCommand(
      ['git-user', '--name="Ada Lovelace"', '--email', 'ada@example.com'],
      { root },
    );

    expect(error?.message, String((error as { stderr?: string } | undefined)?.stderr)).to.equal(
      undefined,
    );
    expect(stdout).to.contain('Successfully set your local git config!');
    expect(gitConfig(repo, '--local', 'user.name')).to.equal('Ada Lovelace');
    expect(gitConfig(repo, '--local', 'user.email')).to.equal('ada@example.com');
  });

  it('sets the global git config with --global', async () => {
    process.chdir(tmp);

    const { stdout, error } = await runCommand(
      ['git-user', '-g', '-n', 'Grace', '-e', 'grace@example.com'],
      {
        root,
      },
    );

    expect(error?.message, String((error as { stderr?: string } | undefined)?.stderr)).to.equal(
      undefined,
    );
    expect(stdout).to.contain('Successfully set your global git config!');
    expect(gitConfig(tmp, '--file', globalConfig, 'user.name')).to.equal('Grace');
    expect(gitConfig(tmp, '--file', globalConfig, 'user.email')).to.equal('grace@example.com');
  });
});
