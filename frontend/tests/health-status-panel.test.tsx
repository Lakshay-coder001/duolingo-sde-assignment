import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HealthStatusPanel } from "@/components/ui/HealthStatusPanel";
import { useUiStore } from "@/store/ui-store";

afterEach(() => {
  cleanup();
  useUiStore.setState({ isHealthRefreshing: false });
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("HealthStatusPanel", () => {
  it("shows a connected state when /health succeeds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: "ok", database: "ok" }),
      }),
    );

    render(<HealthStatusPanel />);

    expect(await screen.findByText("Connected to the backend")).toBeInTheDocument();
    expect(screen.getByText("status: ok · database: ok")).toBeInTheDocument();
  });

  it("shows an error state and retries the health check", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: "ok", database: "ok" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(<HealthStatusPanel />);

    expect(await screen.findByText("Could not reach the backend")).toBeInTheDocument();
    expect(screen.getByText("network down")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Retry connection" }));

    await waitFor(() => {
      expect(screen.getByText("Connected to the backend")).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
