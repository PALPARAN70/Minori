import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ListenButton from "./ListenButton";

class FakeUtterance {
  lang = ""; voice: unknown = null; rate = 1; onend: (() => void) | null = null; onerror: (() => void) | null = null;
  constructor(public text: string) {}
}
function setSpeech(voices: { lang: string }[]) {
  const synth = { getVoices: () => voices, speak: vi.fn(), cancel: vi.fn() };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  return synth;
}
afterEach(() => { Reflect.deleteProperty(window, "speechSynthesis"); vi.unstubAllGlobals(); });

describe("ListenButton", () => {
  it("is hidden when the browser cannot speak", () => {
    const { container } = render(<ListenButton text="こんにちは" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("reads the text in Japanese and can be stopped", async () => {
    const user = userEvent.setup();
    const synth = setSpeech([{ lang: "ja-JP" }]);
    render(<ListenButton text="私は学生です。" />);
    await user.click(await screen.findByRole("button", { name: "Listen" }));
    const said = synth.speak.mock.calls[0][0] as FakeUtterance;
    expect(said).toMatchObject({ text: "私は学生です。", lang: "ja-JP" });
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(synth.cancel).toHaveBeenCalled();
  });

  it("explains when the device has no Japanese voice", async () => {
    const user = userEvent.setup();
    const synth = setSpeech([{ lang: "en-US" }]);
    render(<ListenButton text="こんにちは" />);
    await user.click(await screen.findByRole("button", { name: "Listen" }));
    expect(screen.getByRole("status")).toHaveTextContent("No Japanese voice");
    expect(synth.speak).not.toHaveBeenCalled();
  });
});
