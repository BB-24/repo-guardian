import { computeIssueLabelsFromTitle } from "../src/logic/issueLabeling";

describe("computeIssueLabelsFromTitle", () => {
  it("returns empty for empty titles", () => {
    expect(computeIssueLabelsFromTitle("")).toEqual([]);
    expect(computeIssueLabelsFromTitle("   ")).toEqual([]);
  });

  it("adds bug label when title contains word 'bug'", () => {
    expect(computeIssueLabelsFromTitle("bug: app crashes")).toEqual(["bug"]);
    expect(computeIssueLabelsFromTitle("[BUG] Crash on startup")).toEqual(["bug"]);
  });

  it("does not match 'debug' as 'bug'", () => {
    expect(computeIssueLabelsFromTitle("debug mode broken")).toEqual([]);
  });

  it("adds documentation label when title contains word 'docs'", () => {
    expect(computeIssueLabelsFromTitle("docs: update readme")).toEqual(["documentation"]);
    expect(computeIssueLabelsFromTitle("Update DOCS for API")).toEqual(["documentation"]);
  });

  it("adds both labels when both keywords are present", () => {
    expect(computeIssueLabelsFromTitle("bug + docs: fix and document")).toEqual([
      "bug",
      "documentation"
    ]);
  });
});

