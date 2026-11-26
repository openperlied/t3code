import type { OlderSettledScope } from "@t3tools/client-runtime/state/threads";
import { useGT } from "gt-react";
import { ChevronDownIcon } from "lucide-react";
import { useOlderSettledShelf, useOlderSettledShelfGrowth } from "../../state/olderSettledShelf";
import { cn } from "../../lib/utils";

export const SIDEBAR_HISTORY_PAGE_SIZE = 25;

export function SidebarHistoryMore(props: {
  parent: string;
  rowId: string;
  hiddenCount: number;
  loading: boolean;
  failed: boolean;
  onMore: () => void;
  inFolder?: boolean;
}) {
  const gt = useGT();
  if (props.hiddenCount === 0 && !props.failed && !props.loading) return null;
  return (
    <li className="list-none">
      <button
        type="button"
        data-sidebar-row={props.rowId}
        data-sidebar-parent={props.parent}
        aria-disabled={props.loading}
        onClick={() => {
          if (!props.loading) props.onMore();
        }}
        className={cn(
          "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-sm text-sidebar-muted-foreground hover:bg-sidebar-row-hover hover:text-sidebar-foreground aria-disabled:cursor-default",
          props.inFolder && "ps-9",
        )}
      >
        <ChevronDownIcon aria-hidden className="size-4 shrink-0" />
        {props.loading
          ? gt("Loading")
          : props.failed
            ? gt("Could not load older threads. Retry")
            : gt("{count, plural, one {Show {count} more} other {Show {count} more}}", {
                count: Math.min(props.hiddenCount, SIDEBAR_HISTORY_PAGE_SIZE),
              })}
      </button>
    </li>
  );
}

/** Mount older pages only for expanded folders, scoped to their project copies. */
export function SidebarFolderHistoryMore(props: {
  parent: string;
  scopes: readonly OlderSettledScope[];
  loadedCount: number;
  visibleLimit: number;
  hiddenCount: number;
  onMore: () => void;
}) {
  const shelf = useOlderSettledShelf({
    scopes: props.scopes,
    expanded: true,
    visibleCount: props.visibleLimit,
  });
  useOlderSettledShelfGrowth(shelf, props.loadedCount);
  return (
    <SidebarHistoryMore
      parent={props.parent}
      rowId={`${props.parent}:more`}
      inFolder
      hiddenCount={props.hiddenCount}
      loading={shelf.loading}
      failed={shelf.failed}
      onMore={() => {
        if (shelf.failed) shelf.retry();
        else props.onMore();
      }}
    />
  );
}
