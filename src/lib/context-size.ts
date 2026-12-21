export type ContextSize = {
  totalBytes: number;
  estimatedTokens: number;
  complete: boolean;
  missing: string[];
};

/** Estimate context cost for active skills. Missing SKILL.md files make the total incomplete. */
export function estimateContextSize(skills: { id: string; skillMdBytes: number | null }[]): ContextSize {
  const missing = skills.filter((skill) => skill.skillMdBytes === null).map((skill) => skill.id);
  const totalBytes = skills.reduce((sum, skill) => sum + (skill.skillMdBytes ?? 0), 0);
  return {
    totalBytes,
    estimatedTokens: Math.round(totalBytes / 4),
    complete: missing.length === 0,
    missing,
  };
}
