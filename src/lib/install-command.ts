import type { SkillRef } from './library';

/** Build the documented `skills add` command for OpenCode or a generic agent. */
export function installCommand(
  ref: SkillRef,
  installUrl: string | null,
  agent: 'opencode' | 'generic',
): string {
  const target = installUrl || ref.url;
  const command = `npx skills add ${target} --skill ${ref.slug}`;
  return agent === 'opencode' ? `${command} -g -a opencode` : command;
}
