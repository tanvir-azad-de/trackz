import { describe, expect, it, vi } from "vitest";
import { haptic } from "@/app/haptic";

interface FakeEl {
  tag: string;
  attrs: Record<string, string>;
  style: Record<string, string>;
  type?: string;
  children: FakeEl[];
  setAttribute(k: string, v: string): void;
  appendChild(c: FakeEl): void;
  click: ReturnType<typeof vi.fn>;
  remove: ReturnType<typeof vi.fn>;
}

function fakeDocument() {
  const head: FakeEl[] = [];
  const make = (tag: string): FakeEl => {
    const el: FakeEl = {
      tag,
      attrs: {},
      style: {},
      children: [],
      setAttribute(k, v) {
        el.attrs[k] = v;
      },
      appendChild(c) {
        el.children.push(c);
      },
      click: vi.fn(),
      remove: vi.fn(() => head.splice(head.indexOf(el), 1)),
    };
    return el;
  };
  const doc = { createElement: make, head: { appendChild: (el: FakeEl) => head.push(el) } };
  return { doc: doc as unknown as Document, head };
}

describe("haptic", () => {
  it("uses navigator.vibrate where it exists and touches no DOM", () => {
    const vibrate = vi.fn(() => true);
    const { doc } = fakeDocument();
    const createElement = vi.spyOn(doc, "createElement");
    haptic({ vibrate, document: doc });
    expect(vibrate).toHaveBeenCalledWith(10);
    // Not head.length: the iOS path cleans up after itself, so an empty
    // head can't tell "skipped" from "ran and removed".
    expect(createElement).not.toHaveBeenCalled();
  });

  it("without vibrate (iOS), clicks the label of a hidden switch checkbox and cleans up", () => {
    const { doc, head } = fakeDocument();
    let clicked: FakeEl | undefined;
    const create = doc.createElement.bind(doc);
    (doc as unknown as { createElement: (t: string) => FakeEl }).createElement = (t: string) => {
      const el = create(t) as unknown as FakeEl;
      if (t === "label") el.click.mockImplementation(() => (clicked = el));
      return el;
    };
    haptic({ document: doc });
    expect(clicked?.tag).toBe("label");
    expect(clicked?.style.display).toBe("none");
    const input = clicked?.children[0];
    expect(input?.tag).toBe("input");
    expect(input?.type).toBe("checkbox");
    // The attribute that makes iOS play the haptic.
    expect(input?.attrs.switch).toBe("");
    expect(clicked?.remove).toHaveBeenCalled();
    expect(head).toHaveLength(0);
  });

  it("does nothing without a document", () => {
    expect(() => haptic(null)).not.toThrow();
  });
});
