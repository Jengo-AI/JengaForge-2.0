import React, { useEffect, useMemo, useState } from "react";
import {
  INITIAL_BOOKS,
  INITIAL_CONTEXT_BLOCKS,
  INITIAL_FUNNEL,
  INITIAL_LEDGER,
  INITIAL_LISTINGS,
  INITIAL_METRICS,
  INITIAL_PAYMENT_LINKS,
  INITIAL_VIBES,
} from "./data/seedData";
import {
  ChannelMetric,
  ContextBlock,
  FunnelItem,
  LedgerEntry,
  PaymentLink,
  PhysicalBook,
  PromptListing,
  ToolId,
  VibeProject,
} from "./types/jenga";
import { RetryableSection } from "./components/RetryableSection";
import { BrowserOfflineNotice } from "./components/BrowserOfflineNotice";
import { ThumbnailSafi } from "./components/sections/ThumbnailSafi";
import { WorkflowStacks } from "./components/sections/WorkflowStacks";
import { ShellLayout } from "./components/ShellLayout";
import { OverviewHub } from "./components/sections/OverviewHub";
import { PromptSoko } from "./components/sections/PromptSoko";
import { SafariLearn } from "./components/sections/SafariLearn";
import { JengaPrompts } from "./components/sections/JengaPrompts";
import { VizPromptsStudio } from "./components/sections/VizPromptsStudio";
import { JengaContext } from "./components/sections/JengaContext";
import { VibeShareKE } from "./components/sections/VibeShareKE";
import { BookShareKE } from "./components/sections/BookShareKE";
import { JengaUI } from "./components/sections/JengaUI";
import { BunifuAgent } from "./components/sections/BunifuAgent";
import { DataMambo } from "./components/sections/DataMambo";
import { KahawaPay } from "./components/sections/KahawaPay";
import { PostiFlow } from "./components/sections/PostiFlow";
import { isProductionRelease } from "./lib/firebase";
import { useFirebaseAuth } from "./contexts/FirebaseContext";
import { OnboardingPanel } from "./components/OnboardingPanel";
import { hasCompletedOnboarding, markOnboardingComplete } from "./lib/onboarding";
import {
  addUserChannel,
  addVibeComment,
  createFunnelItemDoc,
  createPaymentLinkDoc,
  publishPhysicalBook,
  publishPromptListing,
  publishVibeProject,
  purchasePromptListing,
  recordKahawaSimulation,
  removeContextBlock,
  saveContextBlock,
  setContextBlockEnabled,
  saveContextOrder,
  seedPersonalWorkspaceIfEmpty,
  setSafariLessonCompleted,
  subscribeContextBlocks,
  subscribeFunnelItems,
  subscribeLedger,
  subscribeOwnedSkills,
  subscribePaymentLinks,
  subscribePhysicalBooks,
  subscribePromptListings,
  subscribeSafariProgress,
  subscribeUserChannels,
  subscribeVibeProjects,
  toggleBookBorrow,
  toggleVibeUpvote,
  updateFunnelStageDoc,
} from "./lib/jengaStore";

function initialTool(): ToolId {
  // Public guide links select only a known workspace. No user data in URLs.
  const target = window.location.hash.slice(1);
  return target === "jengacontext" || target === "thumbnailsafi" || target === "workflowstacks" ? target : "overview";
}

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>(initialTool);
  const [stackTitle, setStackTitle] = useState("");
  const [stackSteps, setStackSteps] = useState<ToolId[]>([]);
  const { user: signedInUser, authReady, syncAvailable, signInWithGoogle } = useFirebaseAuth();
  // Preview features keep their existing behavior; production opens only private context sync.
  const user = isProductionRelease ? null : signedInUser;
  const contextUser = signedInUser;

  // Community feeds (synced from Firestore)
  const [listings, setListings] = useState<PromptListing[]>(INITIAL_LISTINGS);
  const [vibes, setVibes] = useState<VibeProject[]>(INITIAL_VIBES);
  const [books, setBooks] = useState<PhysicalBook[]>(INITIAL_BOOKS);

  // User-scoped persistent state (synced from Firestore when signed in)
  const [ownedSkillIds, setOwnedSkillIds] = useState<string[]>(["ps-1"]);
  const [upvotedVibeIds, setUpvotedVibeIds] = useState<string[]>([]);
  const [safariCompletedIds, setSafariCompletedIds] = useState<string[]>(["sl-1"]);
  const [contextBlocks, setContextBlocks] = useState<ContextBlock[]>(
    isProductionRelease && contextUser ? [] : INITIAL_CONTEXT_BLOCKS
  );
  const [contextLoaded, setContextLoaded] = useState(false);
  const [contextFailed, setContextFailed] = useState(false);
  const [contextSubscription, setContextSubscription] = useState(0);
  const [channels, setChannels] = useState<ChannelMetric[]>(INITIAL_METRICS);
  const [paymentLinks, setPaymentLinks] = useState<PaymentLink[]>(
    INITIAL_PAYMENT_LINKS
  );
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [funnelItems, setFunnelItems] = useState<FunnelItem[]>(INITIAL_FUNNEL);
  const [notice, setNotice] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(() =>
    typeof window === "undefined" ? false : !hasCompletedOnboarding(window.localStorage)
  );

  const dismissOnboarding = () => {
    markOnboardingComplete(window.localStorage);
    setShowOnboarding(false);
  };

  useEffect(() => {
    if (!isProductionRelease || !contextUser) return;
    setContextFailed(false);
    setContextLoaded(false);
    return subscribeContextBlocks(contextUser.uid, (rows) => {
      setContextBlocks(rows);
      setContextLoaded(true);
    }, () => setContextFailed(true));
  }, [contextUser, contextSubscription]);

  // Public community subscriptions
  useEffect(() => {
    if (!user) {
      setListings(INITIAL_LISTINGS);
      setVibes(INITIAL_VIBES);
      setBooks(INITIAL_BOOKS);
      return;
    }
    const unsubListings = subscribePromptListings(setListings);
    const unsubVibes = subscribeVibeProjects(setVibes);
    const unsubBooks = subscribePhysicalBooks(setBooks);
    return () => {
      unsubListings();
      unsubVibes();
      unsubBooks();
    };
  }, [user]);

  // Authenticated user seed + personal real-time subscriptions
  useEffect(() => {
    if (isProductionRelease) return;
    if (!authReady || !user) {
      setOwnedSkillIds(["ps-1"]);
      setUpvotedVibeIds([]);
      setSafariCompletedIds(["sl-1"]);
      setContextBlocks(INITIAL_CONTEXT_BLOCKS);
      setChannels(INITIAL_METRICS);
      setPaymentLinks(INITIAL_PAYMENT_LINKS);
      setLedger(INITIAL_LEDGER);
      setFunnelItems(INITIAL_FUNNEL);
      return;
    }

    void seedPersonalWorkspaceIfEmpty(user).catch(() => {
      setNotice("Workspace sync could not be initialized. Please reload and try again.");
    });

    const unsubs = [
      subscribeOwnedSkills(user.uid, setOwnedSkillIds),
      subscribeSafariProgress(user.uid, setSafariCompletedIds),
      subscribeContextBlocks(user.uid, (rows) => {
        if (rows.length > 0) setContextBlocks(rows);
      }),
      subscribeUserChannels(user.uid, (rows) => {
        if (rows.length > 0) setChannels(rows);
      }),
      subscribePaymentLinks(user.uid, (rows) => {
        if (rows.length > 0) setPaymentLinks(rows);
      }),
      subscribeLedger(user.uid, (rows) => {
        if (rows.length > 0) setLedger(rows);
      }),
      subscribeFunnelItems(user.uid, (rows) => {
        if (rows.length > 0) setFunnelItems(rows);
      }),
    ];

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, user]);

  const requireSignedInUser = async (actionLabel: string) => {
    if (isProductionRelease) {
      setNotice("This feature is a demo. Only JengaContext saves to your account in this release.");
      return null;
    }
    if (user) return user;
    if (!syncAvailable) {
      setNotice("This preview uses local examples. Firebase sync is not configured.");
      return null;
    }
    setNotice(`Sign in with Google to ${actionLabel} and save across sessions.`);
    return await signInWithGoogle();
  };

  // Merge user's owned status into PromptSoko listings
  const hydratedListings = useMemo(
    () =>
      listings.map((item) => ({
        ...item,
        owned: ownedSkillIds.includes(item.id) || item.owned,
      })),
    [listings, ownedSkillIds]
  );

  const ownedSkillsCount = hydratedListings.filter((l) => l.owned).length;
  const ledgerTotalKes = ledger.reduce((sum, tx) => sum + tx.amountKes, 0);

  const recordLocalDemoLedger = (
    description: string,
    method: LedgerEntry["method"],
    amountKes: number
  ) => {
    setLedger((prev) => [
      {
        id: `demo-${Date.now()}`,
        date: "Today",
        description,
        payer: "Demo preview",
        method,
        amountKes,
        status: "Simulated",
      },
      ...prev,
    ]);
  };

  // PromptSoko Handlers
  const handlePurchasePrompt = async (id: string) => {
    const target = hydratedListings.find((l) => l.id === id);
    if (!target || target.owned) return;
    if (!user) {
      setOwnedSkillIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setListings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, sales: item.sales + 1, owned: true } : item))
      );
      recordLocalDemoLedger(`Demo unlock · ${target.title}`, "PromptSoko", target.priceKes);
      setNotice("Demo unlock only. No payment was collected.");
      return;
    }
    await purchasePromptListing(user, target);
  };

  const handleAddListing = async (
    listing: Omit<PromptListing, "id" | "sales" | "owned">
  ) => {
    if (!user) {
      setListings((prev) => [
        {
          ...listing,
          id: `ps-demo-${Date.now()}`,
          sales: 0,
          owned: true,
        },
        ...prev,
      ]);
      setNotice("Demo listing saved in this visit only. Nothing was published or sold.");
      return;
    }
    await publishPromptListing(user, listing);
  };

  // SafariLearn Handler
  const handleToggleSafariLesson = async (lessonId: string) => {
    const currentlyDone = safariCompletedIds.includes(lessonId);
    if (!user) {
      setSafariCompletedIds((prev) =>
        currentlyDone ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
      );
      return;
    }
    await setSafariLessonCompleted(user.uid, lessonId, !currentlyDone);
  };

  // JengaContext Handlers
  const handleToggleContextBlock = async (id: string) => {
    const target = contextBlocks.find((b) => b.id === id);
    if (!target) return;
    const updated = { ...target, enabled: !target.enabled };
    if (!isProductionRelease || !contextUser) setContextBlocks((prev) => prev.map((b) => (b.id === id ? updated : b)));
    if (contextUser) {
      await setContextBlockEnabled(contextUser.uid, id, updated.enabled);
    }
  };

  const handleMoveContextBlock = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= contextBlocks.length) return;
    const copy = [...contextBlocks];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    const reordered = copy.map((b, i) => ({ ...b, order: i }));
    if (!isProductionRelease || !contextUser) setContextBlocks(reordered);
    if (contextUser) await saveContextOrder(contextUser.uid, reordered);
  };

  const handleDeleteContextBlock = async (id: string) => {
    if (!isProductionRelease || !contextUser) setContextBlocks((prev) => prev.filter((b) => b.id !== id));
    if (contextUser) {
      await removeContextBlock(contextUser.uid, id);
    }
  };

  const handleAddContextBlock = async (block: Omit<ContextBlock, "id">) => {
    const newBlock: ContextBlock = {
      ...block,
      id: `cb-${crypto.randomUUID()}`,
    };
    if (contextUser) {
      await saveContextBlock(contextUser.uid, newBlock);
    } else {
      setContextBlocks((prev) => [...prev, newBlock]);
    }
  };

  // VibeShare KE Handlers
  const handleUpvoteVibe = async (id: string) => {
    if (!vibes.some((project) => project.id === id && project.authorId)) return false;
    const activeUser = await requireSignedInUser("upvote projects");
    if (!activeUser) return false;
    const isUpvoted = upvotedVibeIds.includes(id);
    await toggleVibeUpvote(activeUser, id, isUpvoted);
    setUpvotedVibeIds((prev) =>
      isUpvoted ? prev.filter((v) => v !== id) : prev.includes(id) ? prev : [...prev, id]
    );
    return true;
  };

  const handleAddVibeComment = async (id: string, text: string) => {
    if (!vibes.some((project) => project.id === id && project.authorId)) return false;
    const activeUser = await requireSignedInUser("post feedback");
    if (!activeUser) return false;
    await addVibeComment(activeUser, id, text);
    return true;
  };

  const handlePublishVibe = async (
    proj: Omit<VibeProject, "id" | "upvotes" | "createdAt" | "comments">
  ) => {
    const activeUser = await requireSignedInUser("publish to VibeShare KE");
    if (!activeUser) return false;
    await publishVibeProject(activeUser, proj);
    return true;
  };

  // BookShare KE Handlers
  const handleToggleBorrow = async (id: string, borrowerName: string) => {
    const target = books.find((b) => b.id === id);
    if (!target?.ownerId) return false;
    const activeUser = await requireSignedInUser("swap physical books");
    if (!activeUser) return false;
    await toggleBookBorrow(activeUser, target, borrowerName);
    return true;
  };

  const handleAddBook = async (book: Omit<PhysicalBook, "id" | "available">) => {
    const activeUser = await requireSignedInUser("list a book on BookShare KE");
    if (!activeUser) return false;
    await publishPhysicalBook(activeUser, book);
    return true;
  };

  // DataMambo Handler
  const handleAddChannel = async (channel: Omit<ChannelMetric, "id">) => {
    if (!user) {
      setChannels((prev) => [...prev, { ...channel, id: `cm-${Date.now()}` }]);
      return;
    }
    await addUserChannel(user.uid, channel);
  };

  // KahawaPay Handlers
  const handleCreatePaymentLink = async (
    link: Omit<PaymentLink, "id" | "active" | "paymentsCount">
  ) => {
    if (!user) {
      setPaymentLinks((prev) => [
        {
          ...link,
          id: `kp-demo-${Date.now()}`,
          active: true,
          paymentsCount: 0,
        },
        ...prev,
      ]);
      setNotice("Demo checkout saved in this visit only. No payment provider is connected.");
      return;
    }
    await createPaymentLinkDoc(user.uid, link);
  };

  const handleRecordPayment = async (
    linkId: string,
    method: "M-Pesa" | "Card"
  ) => {
    const target = paymentLinks.find((l) => l.id === linkId);
    if (!target) return;
    if (!user) {
      setPaymentLinks((prev) =>
        prev.map((link) =>
          link.id === linkId ? { ...link, paymentsCount: link.paymentsCount + 1 } : link
        )
      );
      recordLocalDemoLedger(`Demo checkout · ${target.title}`, method, target.amountKes);
      setNotice("Demo checkout only. No payment was collected.");
      return;
    }
    await recordKahawaSimulation(user.uid, target, method);
  };

  // PostiFlow Handlers
  const handleAdvanceFunnelStage = async (
    id: string,
    nextStage: FunnelItem["stage"]
  ) => {
    setFunnelItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stage: nextStage } : item))
    );
    if (user) {
      await updateFunnelStageDoc(user.uid, id, nextStage);
    }
  };

  const handleAddFunnelItem = async (item: Omit<FunnelItem, "id">) => {
    if (!user) {
      setFunnelItems((prev) => [{ ...item, id: `pf-${Date.now()}` }, ...prev]);
      return;
    }
    await createFunnelItemDoc(user.uid, item);
  };

  const renderSection = () => {
    switch (activeTool) {
      case "thumbnailsafi":
        return <ThumbnailSafi />;
      case "workflowstacks":
        return <WorkflowStacks onSelect={setActiveTool} title={stackTitle} setTitle={setStackTitle} steps={stackSteps} setSteps={setStackSteps} />;
      case "overview":
        return (
          <OverviewHub
            onSelectTool={setActiveTool}
            ownedSkillsCount={ownedSkillsCount}
            vibeCount={vibes.length}
            bookCount={books.length}
            ledgerTotalKes={ledgerTotalKes}
            showWaitlist
          />
        );
      case "promptsoko":
        return (
          <PromptSoko
            listings={hydratedListings}
            onPurchase={(id) => void handlePurchasePrompt(id)}
            onAddListing={(l) => void handleAddListing(l)}
          />
        );
      case "safarilearn":
        return (
          <SafariLearn
            completedIds={safariCompletedIds}
            onToggleComplete={(id) => void handleToggleSafariLesson(id)}
          />
        );
      case "jengaprompts":
        return <JengaPrompts />;
      case "vizprompts":
        return <VizPromptsStudio />;
      case "jengacontext":
        if (isProductionRelease && contextUser && (contextFailed || !contextLoaded)) {
          return <div role="status">
            {contextFailed ? <>
              Could not load private context blocks. No changes were made.
              {" "}<button className="underline" onClick={() => setContextSubscription((n) => n + 1)}>Retry sync</button>
            </> : "Loading private context blocks…"}
          </div>;
        }
        return (
          <JengaContext
            blocks={contextBlocks}
            cloudSaved={Boolean(contextUser)}
            onToggleBlock={handleToggleContextBlock}
            onMoveBlock={handleMoveContextBlock}
            onDeleteBlock={handleDeleteContextBlock}
            onAddBlock={handleAddContextBlock}
          />
        );
      case "jengaui":
        return <JengaUI />;
      case "vibeshare":
        return (
          <VibeShareKE
            projects={vibes}
            upvotedProjectIds={upvotedVibeIds}
            isCloudBacked={Boolean(user)}
            onUpvote={handleUpvoteVibe}
            onAddComment={handleAddVibeComment}
            onPublishProject={handlePublishVibe}
          />
        );
      case "bookshare":
        return (
          <BookShareKE
            books={books}
            currentUserId={user?.uid}
            onToggleBorrow={handleToggleBorrow}
            onAddBook={handleAddBook}
          />
        );
      case "bunifuagent":
        return <BunifuAgent />;
      case "datamambo":
        return (
          <DataMambo
            channels={channels}
            onAddChannel={(c) => void handleAddChannel(c)}
          />
        );
      case "kahawapay":
        return (
          <KahawaPay
            links={paymentLinks}
            ledger={ledger}
            onCreateLink={(l) => void handleCreatePaymentLink(l)}
            onRecordPayment={(id, method) =>
              void handleRecordPayment(id, method)
            }
          />
        );
      case "postiflow":
        return (
          <PostiFlow
            items={funnelItems}
            onAdvanceStage={(id, stage) =>
              void handleAdvanceFunnelStage(id, stage)
            }
            onAddFunnelItem={(item) => void handleAddFunnelItem(item)}
          />
        );
    }
  };

  return (
    <ShellLayout
      activeTool={activeTool}
      onSelectTool={setActiveTool}
      ownedSkillsCount={ownedSkillsCount}
      ledgerTotalKes={ledgerTotalKes}
    >
      {isProductionRelease && (
        <p className="mb-4 rounded border px-3 py-2 text-sm">
          Public beta. Sign in to save private JengaContext blocks with Google Firebase.
          {" "}Other workspaces use local examples or demos. Hosted AI, community publishing and real payments are off.
          {" "}KahawaPay and PromptSoko amounts are demo previews. You have not paid.
          {" "}<a href="/privacy.html" className="underline">Privacy</a>
        </p>
      )}
      {showOnboarding && (
        <OnboardingPanel
          onDismiss={dismissOnboarding}
          onOpenContext={() => {
            dismissOnboarding();
            setActiveTool("jengacontext");
          }}
        />
      )}
      {notice && (
        <div role="status" className="mb-6 p-3.5 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[6px] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <span>{notice}</span>
          <div className="flex items-center gap-3">
            {!signedInUser && syncAvailable && <button
              onClick={() => void signInWithGoogle()}
              className="px-3 py-1.5 bg-[#0A0A0A] text-[#FFD100] rounded-[4px] uppercase font-semibold"
            >
              Sign in with Google
            </button>}
            <button onClick={() => setNotice(null)} className="underline">
              Dismiss
            </button>
          </div>
        </div>
      )}
      {activeTool === "overview" && <nav aria-label="Public creator guides" className="mb-4 rounded border px-3 py-2 text-sm">
        <span className="font-semibold">Creator guides:</span>{" "}
        <ul className="flex flex-wrap gap-3">
          <li><a className="underline" href="/guides/context-engineering-kenya.html">Context engineering</a></li>
          <li><a className="underline" href="/guides/youtube-thumbnail-kenya.html">YouTube thumbnail design</a></li>
          <li><a className="underline" href="/guides/creator-workflow-stacks-kenya.html">AI workflow planning</a></li>
        </ul>
      </nav>}
      <BrowserOfflineNotice />
      <RetryableSection key={activeTool} label="This workspace">{renderSection()}</RetryableSection>
    </ShellLayout>
  );
}
