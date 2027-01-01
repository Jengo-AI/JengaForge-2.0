import type { ContextBlock } from "../types/jenga";

export type ContextConflictReason =
  | "revision-mismatch"
  | "block-set-changed"
  | "missing-block"
  | "invalid-revision";

export class ContextSyncConflictError extends Error {
  readonly code = "JC-CONFLICT" as const;
  readonly reason: ContextConflictReason;
  readonly expectedRevision: number;
  readonly serverRevision: number;

  constructor(
    reason: ContextConflictReason,
    expectedRevision: number,
    serverRevision: number
  ) {
    const message =
      reason === "missing-block"
        ? "A block in this stack was removed in another session. Refresh before retrying your move."
        : reason === "block-set-changed"
        ? "The stack changed in another session. Refresh before retrying your move."
        : reason === "invalid-revision"
        ? "Sync revision must be a non-negative whole number."
        : "Another tab reordered this context stack first. Refresh to load the latest order, then retry your move.";
    super(message);
    this.name = "ContextSyncConflictError";
    this.reason = reason;
    this.expectedRevision = expectedRevision;
    this.serverRevision = serverRevision;
  }
}

export class ContextAccessError extends Error {
  readonly code = "JC-PERM" as const;

  constructor() {
    super("Access denied for this account's context stack.");
    this.name = "ContextAccessError";
  }
}

export interface ReorderPlan {
  nextBlocks: ContextBlock[];
  expectedBlockIds: string[];
  targetBlockIds: string[];
  changedOrders: Array<{ id: string; order: number }>;
}

export interface PendingMoveDraft {
  blockId: string;
  dir: -1 | 1;
}

export interface ReorderTxMetaDoc {
  uid: string;
  revision: number;
}

export interface ReorderTxBlockDoc {
  uid: string;
  order: number;
}

export interface ReorderTxAdapter {
  getMeta: () => Promise<ReorderTxMetaDoc | null>;
  getBlock: (blockId: string) => Promise<ReorderTxBlockDoc | null>;
  updateBlockOrder: (blockId: string, nextOrder: number) => void;
  setMetaRevision: (
    uid: string,
    nextRevision: number,
    existed: boolean
  ) => void;
}

export interface ReorderCommitResult {
  nextRevision: number;
  updatedCount: number;
}

/**
 * Computes a deterministic move for one block within the current ordered list.
 * Returns null if the block is missing or already at the requested boundary.
 */
export function computeMoveReorder(
  blocks: readonly ContextBlock[],
  blockId: string,
  dir: -1 | 1
): ReorderPlan | null {
  const index = blocks.findIndex((b) => b.id === blockId);
  if (index === -1) return null;

  const targetIndex = index + dir;
  if (targetIndex < 0 || targetIndex >= blocks.length) return null;

  const expectedBlockIds = blocks.map((b) => b.id);
  const reordered = [...blocks];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, moved);

  const nextBlocks = reordered.map((block, order) => ({ ...block, order }));
  const targetBlockIds = nextBlocks.map((b) => b.id);
  const prevOrderById = new Map(
    blocks.map((block, i) => [block.id, block.order ?? i] as const)
  );
  const changedOrders = nextBlocks
    .filter((block, i) => prevOrderById.get(block.id) !== i)
    .map((block) => ({ id: block.id, order: block.order ?? 0 }));

  return {
    nextBlocks,
    expectedBlockIds,
    targetBlockIds,
    changedOrders,
  };
}

/**
 * Re-applies a preserved move draft onto a freshly refreshed stack order so
 * retrying after a conflict never replays a stale full-list ordering.
 */
export function buildRefreshRetryPlan(
  refreshedBlocks: readonly ContextBlock[],
  pendingMove: PendingMoveDraft,
  latestRevision: number
): { expectedRevision: number; plan: ReorderPlan } | null {
  if (!Number.isInteger(latestRevision) || latestRevision < 0) return null;
  const plan = computeMoveReorder(
    refreshedBlocks,
    pendingMove.blockId,
    pendingMove.dir
  );
  if (!plan) return null;
  return { expectedRevision: latestRevision, plan };
}

/**
 * Pure atomic reorder transaction guard.
 *
 * Guarantees:
 * - Rejects stale revisions before staging any write.
 * - Rejects empty, duplicate, or mismatched block-ID sets before staging any write.
 * - Rejects cross-account meta/block access with a non-PII error before staging any write.
 * - Stages ONLY `order` updates for blocks whose server order differs from the target index,
 *   preserving concurrent field edits and `enabled` toggles.
 * - Bumps the revision counter by +1 in the same commit.
 */
export async function executeReorderTransaction(
  tx: ReorderTxAdapter,
  params: {
    actorUid: string;
    expectedRevision: number;
    expectedBlockIds: readonly string[];
    targetBlockIds: readonly string[];
  }
): Promise<ReorderCommitResult> {
  const { actorUid, expectedRevision, expectedBlockIds, targetBlockIds } =
    params;

  if (!actorUid || actorUid.trim().length === 0) {
    throw new ContextAccessError();
  }
  if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
    throw new ContextSyncConflictError(
      "invalid-revision",
      expectedRevision,
      -1
    );
  }
  if (
    expectedBlockIds.length === 0 ||
    expectedBlockIds.length !== targetBlockIds.length
  ) {
    throw new ContextSyncConflictError(
      "block-set-changed",
      expectedRevision,
      expectedRevision
    );
  }

  const expectedSet = new Set(expectedBlockIds);
  const targetSet = new Set(targetBlockIds);
  if (
    expectedSet.size !== expectedBlockIds.length ||
    targetSet.size !== targetBlockIds.length ||
    expectedBlockIds.some((id) => !targetSet.has(id))
  ) {
    throw new ContextSyncConflictError(
      "block-set-changed",
      expectedRevision,
      expectedRevision
    );
  }

  const meta = await tx.getMeta();
  if (meta && meta.uid !== actorUid) {
    throw new ContextAccessError();
  }

  const serverRevision = meta ? meta.revision : 0;
  if (serverRevision !== expectedRevision) {
    throw new ContextSyncConflictError(
      "revision-mismatch",
      expectedRevision,
      serverRevision
    );
  }

  const serverBlocks = await Promise.all(
    targetBlockIds.map(async (id) => ({
      id,
      doc: await tx.getBlock(id),
    }))
  );

  for (const entry of serverBlocks) {
    if (!entry.doc) {
      throw new ContextSyncConflictError(
        "missing-block",
        expectedRevision,
        serverRevision
      );
    }
    if (entry.doc.uid !== actorUid) {
      throw new ContextAccessError();
    }
  }

  let updatedCount = 0;
  serverBlocks.forEach((entry, nextOrder) => {
    if (entry.doc && entry.doc.order !== nextOrder) {
      tx.updateBlockOrder(entry.id, nextOrder);
      updatedCount += 1;
    }
  });

  const nextRevision = serverRevision + 1;
  tx.setMetaRevision(actorUid, nextRevision, meta !== null);
  return { nextRevision, updatedCount };
}
