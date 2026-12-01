// @vitest-environment node
import { describe, expect, it } from "vitest";
import { analyze } from "./analyze";

describe("analyze", () => {
  it("keeps verb endings with their verb and flags particles", async () => {
    const w = await analyze("私は毎日コーヒーを飲みます。", "kanji");
    expect(w.map((x) => x.text + x.punct)).toEqual(["私", "は", "毎日", "コーヒー", "を", "飲みます。"]);
    expect(w.filter((x) => x.particle).map((x) => x.text)).toEqual(["は", "を"]);
    expect(w[5].reading).toBe("のみます");
  }, 60000);

  it("shows every word in the chosen script", async () => {
    expect((await analyze("東京へ行きました。", "hiragana")).map((x) => x.text)).toEqual(["とうきょう", "へ", "いきました"]);
    expect((await analyze("東京へ行きました。", "katakana"))[0].text).toBe("トウキョウ");
  }, 60000);

  it("returns nothing when there is no Japanese", async () => {
    expect(await analyze("hello 123", "kanji")).toEqual([]);
  }, 60000);
});
