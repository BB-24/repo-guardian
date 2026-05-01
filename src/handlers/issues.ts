import type { Context } from "probot";
import { computeIssueLabelsFromTitle } from "../logic/issueLabeling.js";

export async function handleIssueOpened(context: Context<"issues.opened">): Promise<void> {
  const title = context.payload.issue.title ?? "";
  const labelsToAdd = computeIssueLabelsFromTitle(title);
  if (labelsToAdd.length === 0) return;

  try {
    await context.octokit.rest.issues.addLabels(
      context.issue({
        labels: labelsToAdd
      })
    );
  } catch (err) {
    context.log.error({ err, labelsToAdd }, "Failed to add labels to issue");
  }
}

