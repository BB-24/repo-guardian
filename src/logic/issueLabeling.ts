export type IssueLabel = "bug" | "documentation";

function includesWord(haystack: string, needle: string): boolean {
  // Word-boundary-ish match: "bug" matches "bug" and "[bug]" but not "debug".
  // Keep this simple and predictable for labeling.
  const re = new RegExp(String.raw`(^|[\s\W])${needle}($|[\s\W])`, "i");
  return re.test(haystack);
}

export function computeIssueLabelsFromTitle(title: string): IssueLabel[] {
  const normalized = (title ?? "").trim();
  if (!normalized) return [];

  const labels: IssueLabel[] = [];
  if (includesWord(normalized, "bug")) labels.push("bug");
  if (includesWord(normalized, "docs")) labels.push("documentation");
  return labels;
}

