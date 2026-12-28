import { useEffect, useLayoutEffect, useState } from "preact/hooks";
import { TabBar, type TabName } from "@/app/TabBar";
import { HomeScreen } from "@/features/home/HomeScreen";
import { ActivityScreen } from "@/features/activity/ActivityScreen";
import { AccountsScreen } from "@/features/accounts/AccountsScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import { EntrySheet } from "@/features/entry/EntrySheet";
import { savedToast } from "@/features/entry/savedToast";
import { Toast, type ToastState } from "@/components/Toast";
import { useTransactions } from "@/storage/useTransactions";
import type { Transaction } from "@/domain/transaction";
import { emptyFilter, type ActivityFilter } from "@/features/activity/filter";
import { applyServiceWorkerUpdate, registerServiceWorker } from "@/pwa/registerServiceWorker";
import { initializeSync, syncNow } from "@/sync/coordinator";
import { describeSyncAlert } from "@/sync/alerts";
import { restoreSession } from "@/sync/auth";
import { useSyncStatus } from "@/storage/useSyncStatus";
import "@/app/TabBar.css";
import "@/components/Card.css";
import "@/components/Toast.css";
import { haptic } from "@/app/haptic";

/**
 * App shell: 4-tab navigation + center FAB. Home (Phase 10), Activity
 * (Phase 11), Accounts (Phase 12), and Settings' account-type section
 * (the post-Phase-12 SCLB fix's follow-up) are real screens. The FAB
 * opens the quick-entry sheet (Phase 8).
 */
export function App() {
  const [activeTab, setActiveTab] = useState<TabName>("home");
  const [entryOpen, setEntryOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const transactions = useTransactions();
  const syncState = useSyncStatus();

  // Lifted here (rather than owned by ActivityScreen) so a Home insight
  // card can deep-link into a pre-filtered Activity view (closes the gap
  // left open in Phase 10's write-up: "every insight card taps through to
  // a filtered Activity view" was written before Activity existed).
  // `activityFilterNonce` is bumped only on an explicit deep-link and
  // passed to ActivityScreen as `key` — remounting resets the screen's
  // scroll position and internal state cleanly, and plain tab-switching
  // (which doesn't touch the nonce) leaves the screen's own state alone.
  // The filter itself lives here and ActivityScreen writes every edit
  // back: seeding the screen's local state from it instead re-applied a
  // cleared deep-link search on every return to the tab.
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>(emptyFilter());
  const [activityFilterNonce, setActivityFilterNonce] = useState(0);

  // Every screen scrolls the one shared window, so without this a tab
  // opened at the previous tab's scrollY. Reset, not per-tab restore:
  // screens unmount on switch, and Activity's incremental list comes back
  // at its first page, so a saved offset deep in the list has no rows to
  // land on. Layout effect so the new screen never paints at the old
  // offset; deep links go through setActiveTab and are covered too.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  function navigateToActivity(filter: ActivityFilter) {
    setActivityFilter(filter);
    setActivityFilterNonce((n) => n + 1);
    setActiveTab("activity");
  }

  function handleSaved(tx: Transaction) {
    setToast(savedToast(tx, Date.now()));
  }

  // Phase 16: a new service-worker version sitting in "waiting" means a
  // newer build has been deployed since this tab loaded. Reusing the same
  // Toast primitive every other save/delete/account-type action uses
  // (see components/Toast.tsx) rather than inventing a banner/modal — the
  // only difference is durationMs: Infinity, since "reload when you're
  // ready" has none of the urgency of a 5s undo window.
  useEffect(() => {
    registerServiceWorker(() => {
      setToast({
        id: Date.now(),
        message: "A new version of trackz is available.",
        actionLabel: "Reload",
        onAction: applyServiceWorkerUpdate,
        durationMs: Infinity,
      });
    });
  }, []);

  // Phase 15b: bring sync up on mount.
  //
  // Order matters: restoreSession() has to settle BEFORE initializeSync(),
  // because initializeSync() reads the auth state to pick its opening
  // status. Reversed, a returning signed-in user would see "Not syncing"
  // flash before the session landed.
  //
  // restoreSession() resolving false is the normal case for anyone who has
  // never connected Drive, so it is not treated as an error.
  useEffect(() => {
    let cancelled = false;
    void restoreSession().finally(() => {
      if (!cancelled) initializeSync();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Phase 15b: surface sync trouble as a toast. The decision of WHICH
  // statuses interrupt the user lives in sync/alerts.ts (pure, tested);
  // this keeps only the setToast plumbing.
  useEffect(() => {
    const alert = describeSyncAlert(syncState.status, syncState.lastError);
    if (alert && !toast?.message.includes("Sync")) {
      setToast({
        id: Date.now(),
        message: `${alert.label}: ${syncState.lastError}`,
        actionLabel: "Retry",
        onAction: async () => {
          try {
            await syncNow();
          } catch (error) {
            console.error("Manual retry failed:", error);
          }
        },
        durationMs: 8000,
      });
    }
  }, [syncState.status, syncState.lastError, toast?.message]);

  return (
    <div class="app-shell">
      {activeTab === "home" && <HomeScreen onDrillDown={navigateToActivity} />}
      {activeTab === "activity" && (
        <ActivityScreen
          key={activityFilterNonce}
          filter={activityFilter}
          setFilter={setActivityFilter}
          onToast={setToast}
        />
      )}
      {activeTab === "accounts" && <AccountsScreen onDrillDown={navigateToActivity} />}
      {activeTab === "settings" && <SettingsScreen onToast={setToast} onDrillDown={navigateToActivity} />}
      <TabBar
        active={activeTab}
        onNavigate={setActiveTab}
        onFabPress={() => {
          haptic();
          setEntryOpen(true);
        }}
      />
      <EntrySheet
        open={entryOpen}
        transactions={transactions}
        onClose={() => setEntryOpen(false)}
        onSaved={handleSaved}
        onRejected={(message) => setToast({ id: Date.now(), message })}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
