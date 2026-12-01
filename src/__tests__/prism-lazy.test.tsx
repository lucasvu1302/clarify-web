import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpticalPrismCanvasIsland } from "@/components/ui/OpticalPrismCanvasIsland";

const sceneModule = vi.hoisted(() => ({ loads: 0, fail: false }));

vi.mock("@/lib/three-optical-scene", async (importOriginal) => {
  sceneModule.loads += 1;
  if (sceneModule.fail) {
    throw new Error("chunk failed to load (stale tab after a deploy)");
  }
  return importOriginal();
});

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduced && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe("three.js loads only when the optical prism will render (SPEC-CLARIFY-2026-11-30-003 R5.g)", () => {
  const originalMatchMedia = window.matchMedia;
  const originalGetContext = HTMLCanvasElement.prototype.getContext;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it("never loads the scene module under Reduce Motion", async () => {
    mockReducedMotion(true);
    const view = render(<OpticalPrismCanvasIsland />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(sceneModule.loads).toBe(0);
    view.unmount();
  });

  it("never loads the scene module when the browser has no WebGL", async () => {
    mockReducedMotion(false);
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    const view = render(<OpticalPrismCanvasIsland />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(sceneModule.loads).toBe(0);
    view.unmount();
  });

  it("never loads the scene module when probing WebGL throws", async () => {
    mockReducedMotion(false);
    HTMLCanvasElement.prototype.getContext = (() => {
      throw new Error("WebGL blocked by policy");
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    const view = render(<OpticalPrismCanvasIsland compact />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(sceneModule.loads).toBe(0);
    view.unmount();
  });

  it("releases the probe's WebGL context and survives a scene chunk that fails to load (F4)", async () => {
    mockReducedMotion(false);
    const loseContext = vi.fn();
    HTMLCanvasElement.prototype.getContext = (() => ({
      getExtension: (name: string) => (name === "WEBGL_lose_context" ? { loseContext } : null),
    })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    sceneModule.fail = true;
    const view = render(<OpticalPrismCanvasIsland />);
    await waitFor(() => expect(sceneModule.loads).toBe(1));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    expect(loseContext).toHaveBeenCalledTimes(1);
    view.unmount();
    sceneModule.fail = false;
    sceneModule.loads = 0;
  });

  it("loads the scene module and renders once motion is allowed and a renderer exists", async () => {
    mockReducedMotion(false);
    const render3d = vi.fn();
    const view = render(
      <OpticalPrismCanvasIsland
        createRenderer={() => ({
          setPixelRatio: vi.fn(),
          setSize: vi.fn(),
          setClearColor: vi.fn(),
          render: render3d,
          dispose: vi.fn(),
        })}
      />,
    );
    await waitFor(() => expect(sceneModule.loads).toBe(1));
    view.unmount();
  });
});
