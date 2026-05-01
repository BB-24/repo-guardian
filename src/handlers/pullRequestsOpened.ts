import type { Context } from "probot";

const WELCOME_COMMENT = "Thanks for your first contribution! 🎉";

export async function handlePullRequestOpened(
  context: Context<"pull_request.opened">
): Promise<void> {
  const pr = context.payload.pull_request;
  const author = pr.user;
  if (!author) return;

  try {
    const owner = context.payload.repository.owner.login;
    const repo = context.payload.repository.name;

    // Determine if this is the user's first PR in this repository.
    // Search is the most reliable way to count PRs by author.
    const q = `repo:${owner}/${repo} is:pr author:${author.login}`;
    const { data } = await context.octokit.rest.search.issuesAndPullRequests({
      q,
      per_page: 2
    });

    // If search finds only this PR, it's their first.
    const hasOtherPRs = data.items.some((item) => item.number !== pr.number);
    if (hasOtherPRs) return;

    await context.octokit.rest.issues.createComment(
      context.issue({
        body: WELCOME_COMMENT
      })
    );
  } catch (err) {
    context.log.error({ err, prNumber: pr.number }, "Failed to post welcome comment");
  }
}

