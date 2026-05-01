import type { Context } from "probot";
import { isEmptyPullRequestBody } from "../logic/prQuality.js";

const MISSING_BODY_COMMENT =
  "Hi! Could you please add a proper description to this pull request? It helps reviewers understand the change.";

export async function handlePullRequestOpenedOrEdited(
  context: Context<"pull_request.opened" | "pull_request.edited">
): Promise<void> {
  const pr = context.payload.pull_request;
  const body = pr.body ?? "";

  if (!isEmptyPullRequestBody(body)) return;

  try {
    await context.octokit.rest.issues.createComment(
      context.issue({
        body: MISSING_BODY_COMMENT
      })
    );
  } catch (err) {
    context.log.error({ err, prNumber: pr.number }, "Failed to comment on missing PR description");
  }
}

