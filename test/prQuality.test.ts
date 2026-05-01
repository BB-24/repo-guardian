import { isEmptyPullRequestBody } from "../src/logic/prQuality";

describe("isEmptyPullRequestBody", () => {
  it("returns true for empty or whitespace-only body", () => {
    expect(isEmptyPullRequestBody("")).toBe(true);
    expect(isEmptyPullRequestBody("   ")).toBe(true);
    expect(isEmptyPullRequestBody("\n\t")).toBe(true);
  });

  it("returns false for non-empty body", () => {
    expect(isEmptyPullRequestBody("Adds feature X")).toBe(false);
  });
});

