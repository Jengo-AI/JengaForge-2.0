import assert from "node:assert/strict";
import test from "node:test";
import {
  ContextAccessError,
  ContextSyncConflictError,
  buildRefreshRetryPlan,
  computeMoveReorder,
  executeReorderTransaction,
} from "../src/lib/contextReorder.ts";
import type { ContextBlock } from "../src/types/jenga";

interface SyntheticBlockRecord {
  uid: string;
  title: string;
  kind: ContextBlock["kind"];
  weight: ContextBlock["weight"];
  enabled: boolean;
  content: string;
  order: number;
}

class SyntheticReorderStore {
  private blocks = new Map<string, Map<string, SyntheticBlockRecord>>();
  private meta = new Map<string, { uid: string; revision: number }>();
  writeLog: Array<{ type: "order" | "meta"; id: string; value: number }> = [];

  seed(ownerUid: string, initial: ContextBlock[], revision?: number) {
    const map = new Map<string, SyntheticBlockRecord>();
    initial.forEach((b, idx) => {
      map.set(b.id, {
        uid: ownerUid,
        title: b.title,
        kind: b.kind,
        weight: b.weight,
        enabled: b.enabled,
        content: b.content,
        order: b.order ?? idx,
      });
    });
    this.blocks.set(ownerUid, map);
    if (typeof revision === "number") {
      this.meta.set(ownerUid, { uid: ownerUid, revision });
    }
  }

  readOrdered(ownerUid: string): { blocks: ContextBlock[]; revision: number } {
    const map = this.blocks.get(ownerUid) ?? new Map<string, SyntheticBlockRecord>();
    const blocks = Array.from(map.entries())
      .map(([id, d]) => ({
        id,
        title: d.title,
        kind: d.kind,
        weight: d.weight,
        enabled: d.enabled,
        content: d.content,
        order: d.order,
      }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const revision = this.meta.get(ownerUid)?.revision ?? 0;
    return { blocks, revision };
  }

  patchFields(
    ownerUid: string,
    blockId: string,
    patch: Partial<Pick<SyntheticBlockRecord, "title" | "content" | "enabled">>
  ) {
    const map = this.blocks.get(ownerUid);
    const existing = map?.get(blockId);
    if (!existing) throw new Error(`Missing synthetic block ${blockId}`);
    map!.set(blockId, { ...existing, ...patch });
  }

  deleteBlock(ownerUid: string, blockId: string) {
    this.blocks.get(ownerUid)?.delete(blockId);
  }

  async runReorder(
    actorUid: string,
    targetUid: string,
    params: {
      expectedRevision: number;
      expectedBlockIds: readonly string[];
      targetBlockIds: readonly string[];
    }
  ) {
    const map = this.blocks.get(targetUid) ?? new Map<string, SyntheticBlockRecord>();
    const stagedOrders = new Map<string, number>();
    const staged: { meta: { uid: string; revision: number } | null } = {
      meta: null,
    };

    const result = await executeReorderTransaction(
      {
        getMeta: async () => this.meta.get(targetUid) ?? null,
        getBlock: async (id) => {
          const found = map.get(id);
          return found ? { uid: found.uid, order: found.order } : null;
        },
        updateBlockOrder: (id, nextOrder) => {
          stagedOrders.set(id, nextOrder);
        },
        setMetaRevision: (uid, nextRevision) => {
          staged.meta = { uid, revision: nextRevision };
        },
      },
      { actorUid, ...params }
    );

    // Commit atomically only after transaction succeeds
    for (const [id, nextOrder] of stagedOrders.entries()) {
      const existing = map.get(id);
      if (existing) {
        map.set(id, { ...existing, order: nextOrder });
        this.writeLog.push({ type: "order", id, value: nextOrder });
      }
    }
    if (staged.meta) {
      this.meta.set(targetUid, staged.meta);
      this.writeLog.push({
        type: "meta",
        id: "state",
        value: staged.meta.revision,
      });
    }
    return result;
  }
}

function makeSyntheticBlocks(count: number): ContextBlock[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `syn-cb-${String(idx + 1).padStart(2, "0")}`,
    title: `Synthetic Rule ${idx + 1}`,
    kind: "System Rules",
    weight: "High",
    enabled: true,
    content: `Synthetic context content ${idx + 1}.`,
    order: idx,
  }));
}

test("initializes missing revision state at 0 -> 1 on first reorder", async () => {
  const store = new SyntheticReorderStore();
  store.seed("acct-alpha", makeSyntheticBlocks(3));

  const initial = store.readOrdered("acct-alpha");
  assert.equal(initial.revision, 0);

  const move = computeMoveReorder(initial.blocks, "syn-cb-01", 1);
  assert.ok(move);

  const result = await store.runReorder("acct-alpha", "acct-alpha", {
    expectedRevision: 0,
    expectedBlockIds: move.expectedBlockIds,
    targetBlockIds: move.targetBlockIds,
  });

  assert.equal(result.nextRevision, 1);
  assert.equal(result.updatedCount, 2);

  const after = store.readOrdered("acct-alpha");
  assert.equal(after.revision, 1);
  assert.deepEqual(
    after.blocks.map((b) => b.id),
    ["syn-cb-02", "syn-cb-01", "syn-cb-03"]
  );
  assert.deepEqual(
    after.blocks.map((b) => b.order),
    [0, 1, 2]
  );
});

test("stale reorder rejects with JC-CONFLICT, writes nothing, and preserves newer order and edits", async () => {
  const store = new SyntheticReorderStore();
  store.seed("acct-alpha", makeSyntheticBlocks(4), 2);

  // Two tabs load the same revision 2 snapshot
  const tabA = store.readOrdered("acct-alpha");
  const tabB = store.readOrdered("acct-alpha");

  const moveA = computeMoveReorder(tabA.blocks, "syn-cb-01", 1);
  const moveB = computeMoveReorder(tabB.blocks, "syn-cb-04", -1);
  assert.ok(moveA && moveB);

  // Tab A commits reorder -> rev 3 and updates content + enabled on syn-cb-02
  await store.runReorder("acct-alpha", "acct-alpha", {
    expectedRevision: tabA.revision,
    expectedBlockIds: moveA.expectedBlockIds,
    targetBlockIds: moveA.targetBlockIds,
  });
  store.patchFields("acct-alpha", "syn-cb-02", {
    enabled: false,
    content: "Newer concurrent edit from Tab A.",
    title: "Updated Rule 2",
  });

  const writesBeforeStaleAttempt = store.writeLog.length;
  const snapshotBeforeStaleAttempt = store.readOrdered("acct-alpha");

  // Tab B attempts stale reorder at rev 2
  await assert.rejects(
    () =>
      store.runReorder("acct-alpha", "acct-alpha", {
        expectedRevision: tabB.revision,
        expectedBlockIds: moveB.expectedBlockIds,
        targetBlockIds: moveB.targetBlockIds,
      }),
    (err: unknown) => {
      assert.ok(err instanceof ContextSyncConflictError);
      assert.equal(err.code, "JC-CONFLICT");
      assert.equal(err.reason, "revision-mismatch");
      assert.equal(err.expectedRevision, 2);
      assert.equal(err.serverRevision, 3);
      return true;
    }
  );

  // Nothing changed on disk and no staged writes were emitted
  assert.equal(store.writeLog.length, writesBeforeStaleAttempt);
  assert.deepEqual(store.readOrdered("acct-alpha"), snapshotBeforeStaleAttempt);
});

test("reorder updates only order and preserves concurrent enabled toggle and content edits", async () => {
  const store = new SyntheticReorderStore();
  store.seed("acct-alpha", makeSyntheticBlocks(3), 1);

  const tabA = store.readOrdered("acct-alpha");
  const move = computeMoveReorder(tabA.blocks, "syn-cb-03", -1);
  assert.ok(move);

  // Concurrent non-order edit arrives before reorder commits
  store.patchFields("acct-alpha", "syn-cb-03", {
    enabled: false,
    content: "Concurrent edited body.",
  });

  await store.runReorder("acct-alpha", "acct-alpha", {
    expectedRevision: tabA.revision,
    expectedBlockIds: move.expectedBlockIds,
    targetBlockIds: move.targetBlockIds,
  });

  const after = store.readOrdered("acct-alpha");
  assert.equal(after.revision, 2);
  assert.deepEqual(
    after.blocks.map((b) => b.id),
    ["syn-cb-01", "syn-cb-03", "syn-cb-02"]
  );
  const moved = after.blocks.find((b) => b.id === "syn-cb-03");
  assert.equal(moved?.enabled, false);
  assert.equal(moved?.content, "Concurrent edited body.");
});

test("refresh-and-retry applies preserved move draft onto the newer order without reverting prior edits", async () => {
  const store = new SyntheticReorderStore();
  store.seed("acct-alpha", makeSyntheticBlocks(4), 5);

  const tabA = store.readOrdered("acct-alpha");
  const tabB = store.readOrdered("acct-alpha");
  const pendingMove = { blockId: "syn-cb-04", dir: -1 as const };

  const moveA = computeMoveReorder(tabA.blocks, "syn-cb-01", 1);
  assert.ok(moveA);
  await store.runReorder("acct-alpha", "acct-alpha", {
    expectedRevision: tabA.revision,
    expectedBlockIds: moveA.expectedBlockIds,
    targetBlockIds: moveA.targetBlockIds,
  });
  store.patchFields("acct-alpha", "syn-cb-01", { enabled: false });

  // First attempt from Tab B conflicts
  const stalePlan = computeMoveReorder(
    tabB.blocks,
    pendingMove.blockId,
    pendingMove.dir
  );
  assert.ok(stalePlan);
  await assert.rejects(
    () =>
      store.runReorder("acct-alpha", "acct-alpha", {
        expectedRevision: tabB.revision,
        expectedBlockIds: stalePlan.expectedBlockIds,
        targetBlockIds: stalePlan.targetBlockIds,
      }),
    ContextSyncConflictError
  );

  // Tab B refreshes and retries its preserved move draft
  const refreshed = store.readOrdered("acct-alpha");
  const retry = buildRefreshRetryPlan(
    refreshed.blocks,
    pendingMove,
    refreshed.revision
  );
  assert.ok(retry);
  assert.equal(retry.expectedRevision, 6);

  const committed = await store.runReorder("acct-alpha", "acct-alpha", {
    expectedRevision: retry.expectedRevision,
    expectedBlockIds: retry.plan.expectedBlockIds,
    targetBlockIds: retry.plan.targetBlockIds,
  });
  assert.equal(committed.nextRevision, 7);

  const finalState = store.readOrdered("acct-alpha");
  assert.deepEqual(
    finalState.blocks.map((b) => b.id),
    ["syn-cb-02", "syn-cb-01", "syn-cb-04", "syn-cb-03"]
  );
  assert.deepEqual(
    finalState.blocks.map((b) => b.order),
    [0, 1, 2, 3]
  );
  assert.equal(finalState.blocks.find((b) => b.id === "syn-cb-01")?.enabled, false);
});

test("rejects missing block, mismatched/duplicate ID sets, and invalid revisions with zero writes", async () => {
  const store = new SyntheticReorderStore();
  store.seed("acct-alpha", makeSyntheticBlocks(3), 1);
  const initial = store.readOrdered("acct-alpha");
  const move = computeMoveReorder(initial.blocks, "syn-cb-01", 1);
  assert.ok(move);

  // Mismatched / duplicate IDs
  await assert.rejects(
    () =>
      store.runReorder("acct-alpha", "acct-alpha", {
        expectedRevision: 1,
        expectedBlockIds: ["syn-cb-01", "syn-cb-01"],
        targetBlockIds: ["syn-cb-01", "syn-cb-02"],
      }),
    (err: unknown) => {
      assert.ok(err instanceof ContextSyncConflictError);
      assert.equal(err.reason, "block-set-changed");
      return true;
    }
  );

  // Invalid negative revision
  await assert.rejects(
    () =>
      store.runReorder("acct-alpha", "acct-alpha", {
        expectedRevision: -1,
        expectedBlockIds: move.expectedBlockIds,
        targetBlockIds: move.targetBlockIds,
      }),
    (err: unknown) => {
      assert.ok(err instanceof ContextSyncConflictError);
      assert.equal(err.reason, "invalid-revision");
      return true;
    }
  );

  // Block deleted concurrently
  store.deleteBlock("acct-alpha", "syn-cb-03");
  await assert.rejects(
    () =>
      store.runReorder("acct-alpha", "acct-alpha", {
        expectedRevision: 1,
        expectedBlockIds: move.expectedBlockIds,
        targetBlockIds: move.targetBlockIds,
      }),
    (err: unknown) => {
      assert.ok(err instanceof ContextSyncConflictError);
      assert.equal(err.reason, "missing-block");
      return true;
    }
  );

  assert.equal(store.writeLog.length, 0);
});

test("cross-account reorder fails with non-PII JC-PERM and emits zero writes", async () => {
  const store = new SyntheticReorderStore();
  store.seed("acct-alpha", makeSyntheticBlocks(2), 1);
  const alphaState = store.readOrdered("acct-alpha");
  const move = computeMoveReorder(alphaState.blocks, "syn-cb-01", 1);
  assert.ok(move);

  await assert.rejects(
    () =>
      store.runReorder("acct-beta", "acct-alpha", {
        expectedRevision: 1,
        expectedBlockIds: move.expectedBlockIds,
        targetBlockIds: move.targetBlockIds,
      }),
    (err: unknown) => {
      assert.ok(err instanceof ContextAccessError);
      assert.equal(err.code, "JC-PERM");
      assert.doesNotMatch(err.message, /acct-alpha|acct-beta|@|users\//);
      return true;
    }
  );

  assert.equal(store.writeLog.length, 0);
  assert.deepEqual(store.readOrdered("acct-alpha"), alphaState);
});

test("computeMoveReorder and buildRefreshRetryPlan return null for out-of-bounds or deleted targets", () => {
  const blocks = makeSyntheticBlocks(2);
  assert.equal(computeMoveReorder(blocks, "syn-cb-01", -1), null);
  assert.equal(computeMoveReorder(blocks, "syn-cb-02", 1), null);
  assert.equal(computeMoveReorder(blocks, "syn-missing", 1), null);
  assert.equal(
    buildRefreshRetryPlan(blocks, { blockId: "syn-missing", dir: -1 }, 2),
    null
  );
  assert.equal(
    buildRefreshRetryPlan(blocks, { blockId: "syn-cb-01", dir: 1 }, -1),
    null
  );
});
