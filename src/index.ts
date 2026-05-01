import { Probot } from "probot";
import { handleIssueOpened } from "./handlers/issues.js";
import { handlePullRequestOpened } from "./handlers/pullRequestsOpened.js";
import { handlePullRequestOpenedOrEdited } from "./handlers/pullRequestsQuality.js";

export default (app: Probot) => {
  app.on("issues.opened", handleIssueOpened);
  app.on("pull_request.opened", handlePullRequestOpened);
  app.on(["pull_request.opened", "pull_request.edited"], handlePullRequestOpenedOrEdited);
};

