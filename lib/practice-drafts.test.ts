import { beforeEach, expect, it } from "vitest";
import { deviceDrafts } from "./practice-drafts";

beforeEach(() => localStorage.clear());

it("keeps device drafts separate per learner and selects the most recently edited story", () => {
  const guests = deviceDrafts("guest");
  const account = deviceDrafts("account-1");
  const first = { storyKey: "hiragana:a", title: "A", mode: "word" as const, answers: { word: ["a"] }, at: 1 };
  guests.save(first);
  guests.save({ ...first, storyKey: "kanji:text:abcd", at: 2 });
  expect(guests.latest()?.storyKey).toBe("kanji:text:abcd");
  expect(account.latest()).toBeUndefined();
  guests.remove("kanji:text:abcd");
  expect(guests.latest()).toEqual(first);
  guests.save({ ...first, answers: { word: [""] } });
  expect(guests.latest()).toBeUndefined();
});
