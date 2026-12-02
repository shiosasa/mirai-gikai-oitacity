// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { CollectionRun } from "../../shared/types";
import { GatewayCollectionPage } from "./gateway-collection-page";

const save = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("../../server/actions/save-approved-run", () => ({
  saveApprovedRun: save,
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  save.mockClear();
});

it("全文の確認操作前は結果を履歴に保存しない", async () => {
  const run: CollectionRun = {
    id: "run",
    startDate: "2026-03-01",
    endDate: "2026-03-31",
    mode: "full",
    status: "completed",
    createdAt: "2026-04-01T00:00:00Z",
    completedAt: "2026-04-01T00:00:00Z",
    error: null,
    bills: [
      {
        id: "bill",
        billNumber: "議第1号",
        title: "議案",
        summary: "概要の全文",
        status: "approved",
        statusNote: null,
        submitter: null,
        sourceUrls: ["https://www.city.oita.oita.jp/test.pdf"],
      },
    ],
    factionStances: [],
    sources: [],
  };
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify({ run }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  );
  render(<GatewayCollectionPage initialRuns={[]} />);
  fireEvent.change(screen.getByLabelText("開始日"), {
    target: { value: "2026-03-01" },
  });
  fireEvent.change(screen.getByLabelText("終了日"), {
    target: { value: "2026-03-31" },
  });
  fireEvent.click(screen.getByRole("button", { name: "収集開始" }));
  expect(await screen.findByText("概要: 概要の全文")).toBeTruthy();
  const button = screen.getByRole("button", { name: "確認して履歴に保存" });
  expect(button.hasAttribute("disabled")).toBe(true);
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(button);
  await waitFor(() => expect(save).toHaveBeenCalledWith(run));
});
