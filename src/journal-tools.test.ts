import { describe, expect, test } from "bun:test";
import type { ToolContext } from "@opencode/plugin/promise/tool";

import { JournalWrite } from "./tools";

const context = { sessionID: "session-1", agent: "build" } as unknown as ToolContext;

function fakeStore() {
  const calls: Array<{ title: string; body: string }> = [];
  return {
    calls,
    store: {
      write: async (entry: { title: string; body: string }) => {
        calls.push(entry);
        return { id: "entry-1", created: new Date(), ...entry };
      },
    } as unknown as Parameters<typeof JournalWrite>[0],
  };
}

describe("journal_write", () => {
  test("rejects an empty title before writing", async () => {
    const { calls, store } = fakeStore();
    const tool = JournalWrite(store, { directory: "/tmp/project", getModel: () => undefined });
    await expect(tool.execute({ title: "", body: "hello" }, context)).rejects.toThrow(
      "non-empty title",
    );
    await expect(tool.execute({ title: "   ", body: "hello" }, context)).rejects.toThrow(
      "non-empty title",
    );
    expect(calls).toHaveLength(0);
  });

  test("writes a trimmed title", async () => {
    const { calls, store } = fakeStore();
    const tool = JournalWrite(store, { directory: "/tmp/project", getModel: () => undefined });
    await tool.execute({ title: "  Cached search notes  ", body: "body" }, context);
    expect(calls[0]?.title).toBe("Cached search notes");
  });
});
