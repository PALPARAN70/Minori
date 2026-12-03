import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AppProvider from "./AppProvider";
import PracticeView from "./PracticeView";
import ContinueLearning from "./ContinueLearning";
import type { Word } from "@/lib/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

const words: Word[] = [
  { text: "わたし", reading: "わたし", punct: "", meaning: "I" },
  { text: "は", reading: "は", punct: "", meaning: "topic marker", particle: true },
  { text: "がくせい", reading: "がくせい", punct: "。", meaning: "student" },
];
const props = {
  script: "hiragana" as const, storyKey: "hiragana:test", heading: "Hiragana", backHref: "/hiragana",
  backLabel: "← Hiragana", title: "Test story", tag: "Beginner", translation: "I am a student.",
  words, next: { href: "/hiragana/next", label: "Next Story" },
};
const view = (extra: Partial<React.ComponentProps<typeof PracticeView>> = {}) =>
  render(<AppProvider><PracticeView {...props} {...extra} /></AppProvider>);
const boxes = () => screen.getAllByRole("textbox");

beforeEach(() => localStorage.clear());

describe("PracticeView", () => {
  it("resumes both modes from the dashboard, focuses the first empty box and clears a submitted draft", async () => {
    const user = userEvent.setup();
    const first = view();
    await user.type(boxes()[0], "watashi");
    await user.click(screen.getByRole("button", { name: "By Character" }));
    await user.type(boxes()[0], "wa");
    first.unmount();
    const dashboard = render(<AppProvider><ContinueLearning stories={[]} /></AppProvider>);
    expect(await screen.findByRole("link", { name: "Resume story" })).toHaveAttribute("href", "/hiragana/test");
    dashboard.unmount();
    const reopened = view();
    expect(screen.getByRole("button", { name: "By Character" })).toHaveAttribute("aria-pressed", "true");
    expect(boxes()[0]).toHaveValue("wa");
    expect(boxes()[1]).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "By Word" }));
    expect(boxes()[0]).toHaveValue("watashi");
    await user.click(screen.getByRole("button", { name: "Submit Paragraph" }));
    await screen.findByRole("heading", { name: "Attempt history" });
    reopened.unmount();
    view();
    expect(boxes()[0]).toHaveValue("");
  });
  it("restores each mode’s unfinished answers and starts a fresh draft for a different story", async () => {
    const user = userEvent.setup();
    const page = view();
    await user.type(boxes()[0], "watashi");
    await user.click(screen.getByRole("button", { name: "By Character" }));
    await user.type(boxes()[0], "wa");
    await user.click(screen.getByRole("button", { name: "By Word" }));
    expect(boxes()[0]).toHaveValue("watashi");
    await user.click(screen.getByRole("button", { name: "By Character" }));
    expect(boxes()[0]).toHaveValue("wa");
    page.rerender(<AppProvider><PracticeView {...props} storyKey="hiragana:another" /></AppProvider>);
    expect(boxes()[0]).toHaveValue("");
  });

  it("drills only mistakes from this submission and preserves its score", async () => {
    const user = userEvent.setup();
    view();
    await user.type(boxes()[0], "watashi");
    await user.click(screen.getByRole("button", { name: "Submit Paragraph" }));
    await user.click(screen.getByRole("button", { name: "Practice these 2 mistakes" }));
    const drill = within(screen.getByRole("dialog"));
    expect(drill.getAllByRole("textbox")).toHaveLength(2);
    await user.type(drill.getByRole("textbox", { name: /Romaji for は/ }), "ha");
    await user.click(drill.getByRole("button", { name: "Check answers" }));
    expect(drill.getByRole("status")).toHaveTextContent("1 of 2 correct");
    await user.click(drill.getByRole("button", { name: "Close" }));
    expect(screen.getByRole("status")).toHaveTextContent("Score: 1 / 3");
    expect(JSON.parse(localStorage.getItem("minori:attempts:v1")!)).toHaveLength(1);
  });
  it("moves to the next box on Space and Enter without grading", async () => {
    const user = userEvent.setup();
    view();
    await user.type(boxes()[0], "watashi ");
    expect(boxes()[1]).toHaveFocus();
    await user.type(boxes()[1], "{Enter}");
    expect(boxes()[2]).toHaveFocus();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("grades everything on submit, accepting spelling variants, and records the attempt", async () => {
    const user = userEvent.setup();
    view();
    await user.type(boxes()[0], "watasi");
    await user.type(boxes()[1], "ha");
    await user.type(boxes()[2], "gakusei");
    await user.click(screen.getByRole("button", { name: "Submit Paragraph" }));
    expect(screen.getByRole("status")).toHaveTextContent("Score: 3 / 3 words correct (100%)");
    expect(screen.queryByRole("button", { name: /mistake/i })).toBeNull();
    expect(await screen.findByRole("heading", { name: "Attempt history" })).toBeInTheDocument();
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("minori:attempts:v1")!)[0]).toMatchObject({ score: 3, total: 3, pct: 100, textKey: "hiragana:test" });
  });

  it("marks blanks wrong and shows the correct romaji", async () => {
    const user = userEvent.setup();
    view();
    await user.click(screen.getByRole("button", { name: "Submit Paragraph" }));
    expect(screen.getByRole("status")).toHaveTextContent("Score: 0 / 3 words correct (0%)");
    expect(screen.getByText("watashi")).toBeInTheDocument();
    expect(boxes()[0]).toHaveAccessibleName("Romaji for わたし: incorrect, answer watashi");
  });

  it("switches to one box per character and resets on Try Again", async () => {
    const user = userEvent.setup();
    view();
    await user.click(screen.getByRole("button", { name: "By Character" }));
    expect(boxes()).toHaveLength(8);
    await user.click(screen.getByRole("button", { name: "Submit Paragraph" }));
    expect(screen.getByRole("status")).toHaveTextContent("characters correct");
    await screen.findByRole("heading", { name: "Attempt history" });
    await user.click(screen.getByRole("button", { name: "Try Again" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(boxes()[0]).toHaveValue("");
    expect(screen.getAllByRole("row")).toHaveLength(2); // header + the one recorded attempt
  });

  it("toggles the translation and shows a source credit when given", async () => {
    const user = userEvent.setup();
    view({ credit: { label: "Wikipedia: 東京", href: "https://ja.wikipedia.org/wiki/x", license: "CC BY-SA 4.0" } });
    expect(screen.queryByText("I am a student.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Show English Translation" }));
    expect(screen.getByText("I am a student.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Wikipedia: 東京" })).toHaveAttribute("href", "https://ja.wikipedia.org/wiki/x");
  });

  it("shows the English meaning along each word when the translation is on", async () => {
    const user = userEvent.setup();
    view();
    expect(screen.queryByText("student")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Show English Translation" }));
    expect(screen.getByText("student")).toBeInTheDocument();
    expect(screen.getByText("topic marker")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hide English Translation" }));
    expect(screen.queryByText("student")).toBeNull();
  });

  it("lets you review a past attempt, right and wrong boxes, and delete it after confirming", async () => {
    const user = userEvent.setup();
    view();
    await user.type(boxes()[0], "watashi");
    await user.type(boxes()[2], "gakusu"); // wrong; the particle box is left blank
    await user.click(screen.getByRole("button", { name: "Submit Paragraph" }));
    await screen.findByRole("heading", { name: "Attempt history" });

    await user.click(screen.getByRole("button", { name: "View attempt 1" }));
    const review = await screen.findByRole("dialog", { name: "Attempt 1" });
    expect(within(review).getByRole("textbox", { name: "Romaji for わたし: correct, you typed watashi" })).toBeInTheDocument();
    expect(within(review).getByRole("textbox", { name: "Romaji for は: incorrect, answer wa, left blank" })).toBeInTheDocument();
    expect(within(review).getByRole("textbox", { name: "Romaji for がくせい: incorrect, answer gakusei, you typed gakusu" })).toBeInTheDocument();
    expect(within(review).getByText("gakusei")).toBeInTheDocument();
    await user.click(within(review).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Delete attempt 1" }));
    let confirm = await screen.findByRole("dialog", { name: "Delete attempt 1?" });
    await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(2); // cancelling keeps it

    await user.click(screen.getByRole("button", { name: "Delete attempt 1" }));
    confirm = await screen.findByRole("dialog", { name: "Delete attempt 1?" });
    await user.click(within(confirm).getByRole("button", { name: "Delete attempt" }));
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Attempt history" })).toBeNull());
    expect(JSON.parse(localStorage.getItem("minori:attempts:v1")!)).toEqual([]);
  });
});
