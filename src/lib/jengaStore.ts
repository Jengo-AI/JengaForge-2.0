import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { User } from "firebase/auth";
import { db, handleFirestoreError, OperationType } from "./firebase";
import {
  INITIAL_BOOKS,
  INITIAL_CONTEXT_BLOCKS,
  INITIAL_FUNNEL,
  INITIAL_LEDGER,
  INITIAL_LISTINGS,
  INITIAL_METRICS,
  INITIAL_PAYMENT_LINKS,
  INITIAL_VIBES,
} from "../data/seedData";
import {
  ChannelMetric,
  ContextBlock,
  FunnelItem,
  LedgerEntry,
  PaymentLink,
  PhysicalBook,
  PromptListing,
  VibeProject,
} from "../types/jenga";

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function formatTimestamp(ts: unknown, fallback = "Just now"): string {
  if (ts instanceof Timestamp) {
    const d = ts.toDate();
    return d.toLocaleDateString("en-KE", {
      month: "short",
      day: "numeric",
    });
  }
  return fallback;
}

// Seed community collections once if empty in Firestore when a verified user is active
export async function seedCommunityIfEmpty(user: User): Promise<void> {
  if (!user.emailVerified) return;

  try {
    const listingsSnap = await getDocs(
      query(
        collection(db, "prompt_listings"),
        where("visibility", "==", "public"),
        limit(1)
      )
    );
    if (listingsSnap.empty) {
      const batch = writeBatch(db);
      for (const item of INITIAL_LISTINGS) {
        const ref = doc(db, "prompt_listings", item.id);
        batch.set(ref, {
          authorId: user.uid,
          authorName: item.author.slice(0, 80),
          visibility: "public",
          title: item.title.slice(0, 140),
          category: item.category,
          priceKes: item.priceKes,
          priceUsd: item.priceUsd,
          sales: 0,
          summary: item.summary.slice(0, 400),
          promptTemplate: item.promptTemplate.slice(0, 8000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "prompt_listings");
  }

  try {
    const vibesSnap = await getDocs(
      query(
        collection(db, "vibe_projects"),
        where("visibility", "==", "public"),
        limit(1)
      )
    );
    if (vibesSnap.empty) {
      const batch = writeBatch(db);
      for (const proj of INITIAL_VIBES) {
        const ref = doc(db, "vibe_projects", proj.id);
        batch.set(ref, {
          authorId: user.uid,
          creator: proj.creator.slice(0, 80),
          handle: proj.handle.slice(0, 60),
          city: proj.city.slice(0, 60),
          stack: proj.stack,
          visibility: "public",
          title: proj.title.slice(0, 140),
          summary: proj.summary.slice(0, 1000),
          demoUrl: proj.demoUrl.slice(0, 250),
          image: (proj.image || "").slice(0, 300),
          upvotes: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "vibe_projects");
  }

  try {
    const booksSnap = await getDocs(
      query(
        collection(db, "physical_books"),
        where("visibility", "==", "public"),
        limit(1)
      )
    );
    if (booksSnap.empty) {
      const batch = writeBatch(db);
      for (const bk of INITIAL_BOOKS) {
        const ref = doc(db, "physical_books", bk.id);
        batch.set(ref, {
          ownerId: user.uid,
          owner: bk.owner.slice(0, 80),
          visibility: "public",
          title: bk.title.slice(0, 160),
          author: bk.author.slice(0, 100),
          category: bk.category,
          hub: bk.hub,
          condition: bk.condition,
          available: true,
          borrowerId: "",
          borrower: "",
          notes: bk.notes.slice(0, 500),
          coverImage: (bk.coverImage || "").slice(0, 300),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "physical_books");
  }
}

// Seed user's personal workspaces if empty on first login
export async function seedPersonalWorkspaceIfEmpty(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const uid = user.uid;

  try {
    const blocksSnap = await getDocs(
      query(
        collection(db, "users", uid, "context_blocks"),
        where("uid", "==", uid),
        limit(1)
      )
    );
    if (blocksSnap.empty) {
      const batch = writeBatch(db);
      INITIAL_CONTEXT_BLOCKS.forEach((b, idx) => {
        batch.set(doc(db, "users", uid, "context_blocks", b.id), {
          uid,
          title: b.title.slice(0, 120),
          kind: b.kind,
          weight: b.weight,
          enabled: b.enabled,
          content: b.content.slice(0, 4000),
          order: idx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/context_blocks`);
  }

  try {
    const channelsSnap = await getDocs(
      query(
        collection(db, "users", uid, "channels"),
        where("uid", "==", uid),
        limit(1)
      )
    );
    if (channelsSnap.empty) {
      const batch = writeBatch(db);
      for (const ch of INITIAL_METRICS) {
        batch.set(doc(db, "users", uid, "channels", ch.id), {
          uid,
          platform: ch.platform,
          followers: Math.round(ch.followers),
          impressions: Math.round(ch.impressions),
          engagementRate: ch.engagementRate,
          clicks: Math.round(ch.clicks),
          conversions: Math.round(ch.conversions),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/channels`);
  }

  try {
    const linksSnap = await getDocs(
      query(
        collection(db, "users", uid, "payment_links"),
        where("uid", "==", uid),
        limit(1)
      )
    );
    if (linksSnap.empty) {
      const batch = writeBatch(db);
      for (const link of INITIAL_PAYMENT_LINKS) {
        batch.set(doc(db, "users", uid, "payment_links", link.id), {
          uid,
          title: link.title.slice(0, 140),
          type: link.type,
          amountKes: link.amountKes,
          amountUsd: link.amountUsd,
          rail: link.rail,
          active: link.active,
          paymentsCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const tx of INITIAL_LEDGER) {
        batch.set(doc(db, "users", uid, "ledger", tx.id), {
          uid,
          description: tx.description.slice(0, 160),
          payer: tx.payer.slice(0, 120),
          method: tx.method,
          amountKes: tx.amountKes,
          status: tx.status,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/payment_links`);
  }

  try {
    const funnelSnap = await getDocs(
      query(
        collection(db, "users", uid, "funnel_items"),
        where("uid", "==", uid),
        limit(1)
      )
    );
    if (funnelSnap.empty) {
      const batch = writeBatch(db);
      for (const item of INITIAL_FUNNEL) {
        batch.set(doc(db, "users", uid, "funnel_items", item.id), {
          uid,
          title: item.title.slice(0, 140),
          stage: item.stage,
          channels: item.channels.slice(0, 6),
          scheduledFor: item.scheduledFor.slice(0, 60),
          coreCopy: item.coreCopy.slice(0, 2000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/funnel_items`);
  }

  try {
    const progRef = doc(db, "users", uid, "safari_progress", "sl-1");
    const progSnap = await getDocs(
      query(
        collection(db, "users", uid, "safari_progress"),
        where("uid", "==", uid),
        limit(1)
      )
    );
    if (progSnap.empty) {
      await setDoc(progRef, {
        uid,
        lessonId: "sl-1",
        completed: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/safari_progress`);
  }
}

// Community Listeners (public visibility)
export function subscribePromptListings(
  onData: (items: PromptListing[]) => void
) {
  const q = query(
    collection(db, "prompt_listings"),
    where("visibility", "==", "public")
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(INITIAL_LISTINGS);
        return;
      }
      const rows: PromptListing[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorId: data.authorId,
          title: data.title,
          category: data.category,
          author: data.authorName,
          priceKes: data.priceKes,
          priceUsd: data.priceUsd,
          sales: data.sales,
          summary: data.summary,
          promptTemplate: data.promptTemplate,
        };
      });
      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, "prompt_listings");
    }
  );
}

export function subscribeVibeProjects(
  onData: (items: VibeProject[]) => void
) {
  const q = query(
    collection(db, "vibe_projects"),
    where("visibility", "==", "public")
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(INITIAL_VIBES);
        return;
      }
      const rows: VibeProject[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorId: data.authorId,
          title: data.title,
          creator: data.creator,
          handle: data.handle,
          city: data.city,
          stack: data.stack,
          summary: data.summary,
          demoUrl: data.demoUrl,
          image: data.image || undefined,
          upvotes: data.upvotes ?? 0,
          createdAt: formatTimestamp(data.createdAt, "Recently"),
          comments: [],
        };
      });
      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, "vibe_projects");
    }
  );
}

export function subscribeVibeComments(
  projectId: string,
  onData: (comments: VibeProject["comments"]) => void
) {
  const q = query(
    collection(db, "vibe_projects", projectId, "comments"),
    where("visibility", "==", "public")
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          author: data.author,
          text: data.text,
          time: formatTimestamp(data.createdAt, "Just now"),
        };
      });
      onData(rows);
    },
    (err) => {
      handleFirestoreError(
        err,
        OperationType.LIST,
        `vibe_projects/${projectId}/comments`
      );
    }
  );
}

export function subscribePhysicalBooks(
  onData: (items: PhysicalBook[]) => void
) {
  const q = query(
    collection(db, "physical_books"),
    where("visibility", "==", "public")
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(INITIAL_BOOKS);
        return;
      }
      const rows: PhysicalBook[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: data.ownerId,
          title: data.title,
          author: data.author,
          category: data.category,
          owner: data.owner,
          hub: data.hub,
          condition: data.condition,
          available: data.available,
          borrowerId: data.borrowerId || undefined,
          borrower: data.borrower || undefined,
          notes: data.notes,
          coverImage: data.coverImage || undefined,
        };
      });
      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, "physical_books");
    }
  );
}

// User-Scoped Subscriptions (attach ONLY when authenticated)
export function subscribeOwnedSkills(
  uid: string,
  onData: (ids: string[]) => void
) {
  const q = query(
    collection(db, "users", uid, "owned_skills"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.id));
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/owned_skills`);
    }
  );
}

export function subscribeSafariProgress(
  uid: string,
  onData: (completedIds: string[]) => void
) {
  const q = query(
    collection(db, "users", uid, "safari_progress"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.filter((d) => d.data().completed === true).map((d) => d.id)
      );
    },
    (err) => {
      handleFirestoreError(
        err,
        OperationType.LIST,
        `users/${uid}/safari_progress`
      );
    }
  );
}

export function subscribeContextBlocks(
  uid: string,
  onData: (blocks: ContextBlock[]) => void
) {
  const q = query(
    collection(db, "users", uid, "context_blocks"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: ContextBlock[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title,
            kind: data.kind,
            weight: data.weight,
            enabled: data.enabled,
            content: data.content,
            order: data.order ?? 0,
          };
        })
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      onData(rows);
    },
    (err) => {
      handleFirestoreError(
        err,
        OperationType.LIST,
        `users/${uid}/context_blocks`
      );
    }
  );
}

export function subscribeUserChannels(
  uid: string,
  onData: (channels: ChannelMetric[]) => void
) {
  const q = query(
    collection(db, "users", uid, "channels"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            platform: data.platform,
            followers: data.followers,
            impressions: data.impressions,
            engagementRate: data.engagementRate,
            clicks: data.clicks,
            conversions: data.conversions,
          };
        })
      );
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/channels`);
    }
  );
}

export function subscribePaymentLinks(
  uid: string,
  onData: (links: PaymentLink[]) => void
) {
  const q = query(
    collection(db, "users", uid, "payment_links"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title,
            type: data.type,
            amountKes: data.amountKes,
            amountUsd: data.amountUsd,
            rail: data.rail,
            active: data.active,
            paymentsCount: data.paymentsCount,
          };
        })
      );
    },
    (err) => {
      handleFirestoreError(
        err,
        OperationType.LIST,
        `users/${uid}/payment_links`
      );
    }
  );
}

export function subscribeLedger(
  uid: string,
  onData: (entries: LedgerEntry[]) => void
) {
  const q = query(
    collection(db, "users", uid, "ledger"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            date: formatTimestamp(data.createdAt, "Today"),
            description: data.description,
            payer: data.payer,
            method: data.method,
            amountKes: data.amountKes,
            status: data.status,
          };
        })
      );
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/ledger`);
    }
  );
}

export function subscribeFunnelItems(
  uid: string,
  onData: (items: FunnelItem[]) => void
) {
  const q = query(
    collection(db, "users", uid, "funnel_items"),
    where("uid", "==", uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title,
            stage: data.stage,
            channels: data.channels,
            scheduledFor: data.scheduledFor,
            coreCopy: data.coreCopy,
          };
        })
      );
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/funnel_items`);
    }
  );
}

// Mutations with Payload Constraints & Structured Error Handling
export async function purchasePromptListing(
  user: User,
  listing: PromptListing
): Promise<void> {
  const uid = user.uid;
  const batch = writeBatch(db);
  const ownedRef = doc(db, "users", uid, "owned_skills", listing.id);
  const listingRef = doc(db, "prompt_listings", listing.id);
  const txId = makeSafeId("tx");
  const ledgerRef = doc(db, "users", uid, "ledger", txId);

  batch.set(ownedRef, {
    uid,
    listingId: listing.id,
    title: listing.title.slice(0, 140),
    priceKes: listing.priceKes,
    unlockedAt: serverTimestamp(),
  });
  batch.set(ledgerRef, {
    uid,
    description: `PromptSoko · ${listing.title}`.slice(0, 160),
    payer: (user.displayName || "Toolbox Checkout").slice(0, 120),
    method: "PromptSoko",
    amountKes: Math.max(1, listing.priceKes),
    status: "Settled",
    createdAt: serverTimestamp(),
  });
  batch.update(listingRef, {
    sales: increment(1),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `prompt_listings/${listing.id}`
    );
  }
}

export async function publishPromptListing(
  user: User,
  listing: Omit<PromptListing, "id" | "sales" | "owned" | "authorId">
): Promise<void> {
  const id = makeSafeId("ps");
  const ref = doc(db, "prompt_listings", id);
  try {
    await setDoc(ref, {
      authorId: user.uid,
      authorName: (listing.author || user.displayName || "Jengo Builder").slice(
        0,
        80
      ),
      visibility: "public",
      title: listing.title.trim().slice(0, 140),
      category: listing.category,
      priceKes: Math.min(1000000, Math.max(100, listing.priceKes)),
      priceUsd: Math.min(10000, Math.max(1, listing.priceUsd)),
      sales: 0,
      summary: listing.summary.trim().slice(0, 400),
      promptTemplate: listing.promptTemplate.trim().slice(0, 8000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `prompt_listings/${id}`);
  }
}

export async function publishVibeProject(
  user: User,
  proj: Omit<VibeProject, "id" | "upvotes" | "createdAt" | "comments" | "authorId">
): Promise<void> {
  const id = makeSafeId("vs");
  const ref = doc(db, "vibe_projects", id);
  try {
    await setDoc(ref, {
      authorId: user.uid,
      creator: (proj.creator || user.displayName || "Kenyan Maker").slice(0, 80),
      handle: proj.handle.slice(0, 60),
      city: proj.city.slice(0, 60),
      stack: proj.stack,
      visibility: "public",
      title: proj.title.trim().slice(0, 140),
      summary: proj.summary.trim().slice(0, 1000),
      demoUrl: proj.demoUrl.trim().slice(0, 250),
      image: (proj.image || "").slice(0, 300),
      upvotes: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `vibe_projects/${id}`);
  }
}

export async function toggleVibeUpvote(
  user: User,
  projectId: string,
  currentlyUpvoted: boolean
): Promise<void> {
  const uid = user.uid;
  const projectRef = doc(db, "vibe_projects", projectId);
  const upvoteRef = doc(db, "vibe_projects", projectId, "upvotes", uid);
  const batch = writeBatch(db);

  if (currentlyUpvoted) {
    batch.delete(upvoteRef);
    batch.update(projectRef, {
      upvotes: increment(-1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(upvoteRef, {
      uid,
      createdAt: serverTimestamp(),
    });
    batch.update(projectRef, {
      upvotes: increment(1),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `vibe_projects/${projectId}/upvotes/${uid}`
    );
  }
}

export async function addVibeComment(
  user: User,
  projectId: string,
  text: string
): Promise<void> {
  const id = makeSafeId("c");
  const ref = doc(db, "vibe_projects", projectId, "comments", id);
  try {
    await setDoc(ref, {
      authorId: user.uid,
      author: (user.displayName || "Builder").slice(0, 80),
      visibility: "public",
      text: text.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `vibe_projects/${projectId}/comments/${id}`
    );
  }
}

export async function publishPhysicalBook(
  user: User,
  book: Omit<PhysicalBook, "id" | "available" | "ownerId">
): Promise<void> {
  const id = makeSafeId("bk");
  const ref = doc(db, "physical_books", id);
  try {
    await setDoc(ref, {
      ownerId: user.uid,
      owner: (book.owner || user.displayName || "Member").slice(0, 80),
      visibility: "public",
      title: book.title.trim().slice(0, 160),
      author: book.author.trim().slice(0, 100),
      category: book.category,
      hub: book.hub,
      condition: book.condition,
      available: true,
      borrowerId: "",
      borrower: "",
      notes: book.notes.trim().slice(0, 500),
      coverImage: (book.coverImage || "").slice(0, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `physical_books/${id}`);
  }
}

export async function toggleBookBorrow(
  user: User,
  book: PhysicalBook,
  borrowerName: string
): Promise<void> {
  const ref = doc(db, "physical_books", book.id);
  try {
    if (book.available) {
      await updateDoc(ref, {
        available: false,
        borrowerId: user.uid,
        borrower: (borrowerName || user.displayName || "Member").slice(0, 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        available: true,
        borrowerId: "",
        borrower: "",
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `physical_books/${book.id}`);
  }
}

export async function setSafariLessonCompleted(
  uid: string,
  lessonId: string,
  completed: boolean
): Promise<void> {
  const ref = doc(db, "users", uid, "safari_progress", lessonId);
  try {
    await setDoc(ref, {
      uid,
      lessonId,
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `users/${uid}/safari_progress/${lessonId}`
    );
  }
}

export async function saveContextBlock(
  uid: string,
  block: ContextBlock,
  isNew: boolean
): Promise<void> {
  const ref = doc(db, "users", uid, "context_blocks", block.id);
  try {
    if (isNew) {
      await setDoc(ref, {
        uid,
        title: block.title.slice(0, 120),
        kind: block.kind,
        weight: block.weight,
        enabled: block.enabled,
        content: block.content.slice(0, 4000),
        order: block.order ?? 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: block.title.slice(0, 120),
        kind: block.kind,
        weight: block.weight,
        enabled: block.enabled,
        content: block.content.slice(0, 4000),
        order: block.order ?? 0,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `users/${uid}/context_blocks/${block.id}`
    );
  }
}

export async function removeContextBlock(
  uid: string,
  blockId: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, "users", uid, "context_blocks", blockId));
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.DELETE,
      `users/${uid}/context_blocks/${blockId}`
    );
  }
}

export async function addUserChannel(
  uid: string,
  channel: Omit<ChannelMetric, "id">
): Promise<void> {
  const id = makeSafeId("cm");
  try {
    await setDoc(doc(db, "users", uid, "channels", id), {
      uid,
      platform: channel.platform,
      followers: Math.round(channel.followers),
      impressions: Math.round(channel.impressions),
      engagementRate: channel.engagementRate,
      clicks: Math.round(channel.clicks),
      conversions: Math.round(channel.conversions),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/channels/${id}`);
  }
}

export async function createPaymentLinkDoc(
  uid: string,
  link: Omit<PaymentLink, "id" | "active" | "paymentsCount">
): Promise<void> {
  const id = makeSafeId("kp");
  try {
    await setDoc(doc(db, "users", uid, "payment_links", id), {
      uid,
      title: link.title.slice(0, 140),
      type: link.type,
      amountKes: Math.min(5000000, Math.max(50, link.amountKes)),
      amountUsd: Math.min(50000, Math.max(1, link.amountUsd)),
      rail: link.rail,
      active: true,
      paymentsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `users/${uid}/payment_links/${id}`
    );
  }
}

export async function recordKahawaPayment(
  uid: string,
  link: PaymentLink,
  payer: string,
  method: "M-Pesa" | "Card"
): Promise<void> {
  const batch = writeBatch(db);
  const linkRef = doc(db, "users", uid, "payment_links", link.id);
  const txId = makeSafeId("tx");
  const ledgerRef = doc(db, "users", uid, "ledger", txId);

  batch.update(linkRef, {
    paymentsCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  batch.set(ledgerRef, {
    uid,
    description: link.title.slice(0, 160),
    payer: payer.slice(0, 120),
    method,
    amountKes: Math.max(1, link.amountKes),
    status: "Settled",
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `users/${uid}/payment_links/${link.id}`
    );
  }
}

export async function createFunnelItemDoc(
  uid: string,
  item: Omit<FunnelItem, "id">
): Promise<void> {
  const id = makeSafeId("pf");
  try {
    await setDoc(doc(db, "users", uid, "funnel_items", id), {
      uid,
      title: item.title.slice(0, 140),
      stage: item.stage,
      channels: item.channels.slice(0, 6),
      scheduledFor: item.scheduledFor.slice(0, 60),
      coreCopy: item.coreCopy.slice(0, 2000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `users/${uid}/funnel_items/${id}`
    );
  }
}

export async function updateFunnelStageDoc(
  uid: string,
  itemId: string,
  nextStage: FunnelItem["stage"]
): Promise<void> {
  try {
    await updateDoc(doc(db, "users", uid, "funnel_items", itemId), {
      stage: nextStage,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.UPDATE,
      `users/${uid}/funnel_items/${itemId}`
    );
  }
}
