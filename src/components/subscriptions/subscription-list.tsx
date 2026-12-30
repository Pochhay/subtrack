"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  deleteSubscription,
  toggleSubscriptionActive,
} from "@/actions/subscriptions";
import {
  IconEdit,
  IconInbox,
  IconPause,
  IconPlay,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import type { Category, Subscription } from "@/db/schema";
import { daysUntil, formatDate } from "@/lib/dates";
import { formatMoney, monthlyCost, totalsByCurrency } from "@/lib/money";
import { SubscriptionForm } from "./subscription-form";

interface Props {
  subscriptions: Subscription[];
  categories: Category[];
  defaultCurrency?: string;
  initialOpenAdd?: boolean;
}

type StatusFilter = "all" | "active" | "paused";
type SortOption = "renewal" | "monthly" | "name";

export function SubscriptionList({
  subscriptions,
  categories,
  defaultCurrency = "USD",
  initialOpenAdd = false,
}: Props) {
  const [adding, setAdding] = useState(initialOpenAdd);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [deleting, setDeleting] = useState<Subscription | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("renewal");

  const catById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = subscriptions.filter((s) => {
      if (status === "active" && !s.isActive) return false;
      if (status === "paused" && s.isActive) return false;
      if (categoryFilter === "none" && s.categoryId !== null) return false;
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "none" &&
        String(s.categoryId) !== categoryFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.notes ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "monthly") {
        return (
          monthlyCost(Number(b.cost), b.billingCycle) -
          monthlyCost(Number(a.cost), a.billingCycle)
        );
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return a.nextRenewal.localeCompare(b.nextRenewal);
    });
  }, [subscriptions, query, status, categoryFilter, sortBy]);

  const filteredTotals = useMemo(() => totalsByCurrency(filtered), [filtered]);
  const hasFilters =
    query.trim() !== "" || status !== "all" || categoryFilter !== "all";

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setCategoryFilter("all");
  }

  function handleToggle(sub: Subscription) {
    setTogglingId(sub.id);
    startTransition(async () => {
      const res = await toggleSubscriptionActive(sub.id);
      if (res.ok) {
        toast.success(
          sub.isActive ? `${sub.name} paused` : `${sub.name} resumed`,
        );
      } else {
        toast.error(res.error ?? "Update failed");
      }
      setTogglingId(null);
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    startTransition(async () => {
      const res = await deleteSubscription(deleting.id);
      if (res.ok) {
        toast.success("Subscription deleted");
      } else {
        toast.error(res.error ?? "Delete failed");
      }
      setDeleting(null);
    });
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <IconSearch
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or notes…"
              aria-label="Search subscriptions"
              className="pl-9"
            />
          </div>

          <div className="inline-flex h-10 items-center rounded-[6px] border border-border bg-surface p-0.5">
            {(["all", "active", "paused"] as StatusFilter[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setStatus(opt)}
                className={
                  "h-full cursor-pointer rounded-[4px] px-3 text-xs font-medium capitalize transition-colors " +
                  (status === opt
                    ? "bg-card text-foreground border border-border"
                    : "text-muted-foreground hover:text-foreground")
                }
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="w-44">
            <Select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              <option value="none">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-44">
            <Select
              aria-label="Sort subscriptions"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="renewal">Next renewal</option>
              <option value="monthly">Highest cost</option>
              <option value="name">Name A–Z</option>
            </Select>
          </div>
        </div>

        <Button variant="primary" onClick={() => setAdding(true)}>
          <IconPlus size={15} />
          Add subscription
        </Button>
      </div>

      {/* Filtered summary bar */}
      {subscriptions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-border-soft bg-surface px-4 py-2.5 text-xs text-muted-foreground">
          <span>
            Showing <strong className="font-medium text-foreground">{filtered.length}</strong>{" "}
            of {subscriptions.length} subscription{subscriptions.length === 1 ? "" : "s"}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {filteredTotals.map((t) => (
              <span key={t.currency} className="font-mono tabular-nums text-foreground">
                {formatMoney(t.monthly, t.currency)}/mo active
              </span>
            ))}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {subscriptions.length === 0 ? (
        <Card tone="stone" className="flex flex-col items-center gap-3 p-12 text-center">
          <div className="flex size-11 items-center justify-center rounded-[8px] border border-border bg-card text-muted-foreground">
            <IconInbox size={20} />
          </div>
          <h2 className="text-base font-medium text-foreground">
            No subscriptions yet
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add your first recurring charge to track monthly spend and receive
            automated renewal alerts.
          </p>
          <Button variant="primary" onClick={() => setAdding(true)}>
            <IconPlus size={15} />
            Add your first subscription
          </Button>
        </Card>
      ) : filtered.length === 0 ? (
        <Card tone="stone" className="flex flex-col items-center gap-3 p-12 text-center">
          <h2 className="text-base font-medium text-foreground">
            No matching subscriptions
          </h2>
          <p className="text-sm text-muted-foreground">
            Try clearing your search or changing the active filters.
          </p>
          <Button variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Cost</th>
                <th className="hidden px-4 py-3 sm:table-cell">Monthly eq.</th>
                <th className="hidden px-4 py-3 md:table-cell">Category</th>
                <th className="px-4 py-3">Renews</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {filtered.map((s) => {
                const cat = s.categoryId ? catById.get(s.categoryId) : undefined;
                const days = daysUntil(s.nextRenewal);
                const isOverdue = s.isActive && days < 0;
                const isSoon = s.isActive && days >= 0 && days <= 7;
                const isToggling = pending && togglingId === s.id;

                return (
                  <tr
                    key={s.id}
                    className={
                      "transition-colors hover:bg-surface/60 " +
                      (s.isActive ? "" : "opacity-60")
                    }
                  >
                    <td className="max-w-[240px] px-4 py-3">
                      <p className="truncate font-medium text-foreground">
                        {s.name}
                        {!s.isActive && (
                          <span className="ml-2 rounded-[4px] border border-border bg-surface px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                            Paused
                          </span>
                        )}
                      </p>
                      {s.notes && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {s.notes}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-foreground">
                      {formatMoney(Number(s.cost), s.currency)}
                      <span className="ml-1 font-sans text-xs text-muted-foreground">
                        /{s.billingCycle === "weekly" ? "wk" : s.billingCycle === "monthly" ? "mo" : "yr"}
                      </span>
                    </td>
                    <td className="hidden whitespace-nowrap px-4 py-3 font-mono tabular-nums text-muted-foreground sm:table-cell">
                      {formatMoney(monthlyCost(Number(s.cost), s.billingCycle), s.currency)}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      {cat ? <Badge color={cat.color}>{cat.name}</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-mono text-xs tabular-nums text-foreground sm:text-sm">
                        {formatDate(s.nextRenewal)}
                      </span>
                      {isOverdue && (
                        <span className="ml-2 rounded-[4px] bg-destructive/10 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
                          Overdue
                        </span>
                      )}
                      {isSoon && (
                        <span className="ml-2 rounded-[4px] bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
                          {days === 0 ? "Today" : `${days}d`}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggle(s)}
                          disabled={isToggling}
                          aria-label={s.isActive ? `Pause ${s.name}` : `Resume ${s.name}`}
                          className="h-8 px-2.5"
                        >
                          {s.isActive ? (
                            <>
                              <IconPause size={12} />
                              <span className="hidden lg:inline">Pause</span>
                            </>
                          ) : (
                            <>
                              <IconPlay size={12} />
                              <span className="hidden lg:inline">Resume</span>
                            </>
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditing(s)}
                          aria-label={`Edit ${s.name}`}
                          className="h-8 px-2"
                        >
                          <IconEdit size={13} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleting(s)}
                          aria-label={`Delete ${s.name}`}
                          className="h-8 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <IconTrash size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Add subscription"
      >
        {adding && (
          <SubscriptionForm
            categories={categories}
            defaultCurrency={defaultCurrency}
            onDone={() => setAdding(false)}
          />
        )}
      </Dialog>

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Edit subscription"
      >
        {editing && (
          <SubscriptionForm
            key={editing.id}
            categories={categories}
            defaultCurrency={defaultCurrency}
            subscription={editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Delete subscription"
      >
        <p className="mb-5 text-sm text-muted-foreground">
          Permanently delete <strong className="font-medium text-foreground">{deleting?.name}</strong>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirmDelete} disabled={pending}>
            {pending ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
