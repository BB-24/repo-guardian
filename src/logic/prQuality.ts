export function isEmptyPullRequestBody(body: string): boolean {
  return (body ?? "").trim().length === 0;
}

