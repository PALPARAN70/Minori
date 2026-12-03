import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Dashboard from "@/app/page";
import ScriptPage from "@/app/[script]/page";
import { toRomaji } from "@/lib/romaji";
import { kanjiGroups } from "@/content/common-kanji";

describe("quiz before reading", () => {
  it.each([
    ["hiragana", /^[ぁ-ん]+$/],
    ["katakana", /^[ァ-ン]+$/],
    ["kanji", /[一-龯]/],
  ] as const)("opens a round directly from the %s story list", async (script, alphabet) => {
    const user = userEvent.setup();
    render(await ScriptPage({ params: Promise.resolve({ script }) }));
    const trigger = screen.getByRole("button", { name: /^Quiz me/ });
    await user.click(trigger);
    const dialog = within(screen.getByRole("dialog", { name: /Ka(?:na|nji) quiz/ }));
    const inputs = dialog.getAllByRole("textbox");
    expect(inputs).toHaveLength(5);
    for (const input of inputs) expect(input.getAttribute("aria-label")?.replace("Romaji for ", "")).toMatch(alphabet);
    await user.click(dialog.getByRole("button", { name: "Back to stories" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("group", { name: "Filter by level" })).toBeVisible();
  });
});

describe("dashboard kana charts", () => {
  it("quizzes the chosen category and script before returning to the chart", async () => {
    const user = userEvent.setup();
    render(<Dashboard />);
    await user.click(screen.getByRole("button", { name: "Katakana chart" }));
    const chart = within(screen.getByRole("dialog"));
    await user.click(chart.getByRole("button", { name: "Quiz me on Semi-voiced sounds" }));
    expect(chart.queryByRole("list")).toBeNull();
    const inputs = chart.getAllByRole("textbox");
    const glyphs = inputs.map(input => input.getAttribute("aria-label")!.replace("Romaji for ", ""));
    expect([...glyphs].sort()).toEqual([..."パピプペポ"].sort());
    for (const [i, input] of inputs.entries()) await user.type(input, toRomaji(glyphs[i]));
    await user.click(chart.getByRole("button", { name: "Check answers" }));
    expect(chart.getByRole("status")).toHaveTextContent("5 of 5 correct");
    await user.click(chart.getByRole("button", { name: "Next round" }));
    expect(chart.getAllByRole("textbox")[0]).toHaveValue("");
    await user.click(chart.getByRole("button", { name: "Back to chart" }));
    expect(chart.getByRole("button", { name: "Katakana" })).toHaveAttribute("aria-pressed", "true");
    await user.click(chart.getByRole("button", { name: "Quiz me on Less common forms" }));
    expect(chart.getAllByRole("textbox")).toHaveLength(2);
  });

  it.each([
    ["Hiragana", "Hiragana"],
    ["Katakana", "Katakana"],
  ])("opens the default chart from the %s card", async (script, view) => {
    const user = userEvent.setup();
    render(<Dashboard />);
    const link = screen.getByRole("link", { name: script });
    expect(link).toHaveAttribute("href", `/${script.toLowerCase()}`);
    const card = link.closest("article")!;
    const trigger = within(card).getByRole("button", { name: `${view} chart` });
    expect(link).not.toContainElement(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(trigger);

    const chart = within(screen.getByRole("dialog", { name: "Kana reference" }));
    expect(chart.getByRole("button", { name: view })).toHaveAttribute("aria-pressed", "true");
    const basic = within(chart.getByRole("list", { name: "Basic kana" }));
    expect(basic.getAllByText(/^[a-z]+$/)).toHaveLength(46);
    expect(Boolean(basic.queryByText("あ"))).toBe(view !== "Katakana");
    expect(Boolean(basic.queryByText("ア"))).toBe(view !== "Hiragana");
    expect(chart.getByRole("heading", { name: "Contracted sounds" })).toBeVisible();
    expect(chart.getAllByText("ji")).toHaveLength(2);

    await user.click(chart.getByRole("button", { name: "Katakana" }));
    expect(basic.queryByText("あ")).toBeNull();
    expect(chart.getByText("ティ")).toBeVisible();
    await user.click(chart.getByRole("button", { name: "Hiragana" }));
    expect(chart.queryByText("ティ")).toBeNull();
    expect(basic.getByText("あ")).toBeVisible();
    await user.click(chart.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it("opens the common kanji reference, switches to combined kana, and quizzes real story words", async () => {
  const user = userEvent.setup();
  render(<Dashboard />);
  await user.click(screen.getByRole("button", { name: "Kanji chart" }));
  const chart = within(screen.getByRole("dialog", { name: "Common kanji" }));
  expect(chart.getByText("学")).toBeVisible();
  expect(chart.getAllByRole("link", { name: "My Day" })[0]).toHaveAttribute("href", "/kanji/my-day");
  await user.click(chart.getByRole("button", { name: "Hiragana & Katakana" }));
  expect(chart.getByText("あ")).toBeVisible();
  expect(chart.getByText("ア")).toBeVisible();
  await user.click(chart.getByRole("button", { name: "Kanji" }));
  await user.click(chart.getByRole("button", { name: "Quiz me on kanji" }));
  const words = kanjiGroups.flatMap(group => group.entries.map(entry => entry.word));
  const inputs = chart.getAllByRole("textbox");
  expect(new Set(inputs.map(input => input.getAttribute("aria-label"))).size).toBe(5);
  for (const input of inputs) {
    const word = words.find(w => input.getAttribute("aria-label") === `Romaji for ${w.text}`)!;
    await user.type(input, toRomaji(word.reading));
  }
  await user.click(chart.getByRole("button", { name: "Check answers" }));
  expect(chart.getByRole("status")).toHaveTextContent("5 of 5 correct");
  await user.click(chart.getByRole("button", { name: "Back to chart" }));
  expect(chart.getByRole("heading", { name: "Common kanji" })).toBeVisible();
});
