import type { Metadata } from "next";

import { EmptyConversation, MessageDetail } from "@/components/messages/message-detail";
import { MessageList } from "@/components/messages/message-list";
import { messagesHref } from "@/components/messages/format";
import { requireUser } from "@/lib/auth/dal";
import { cn } from "@/lib/utils";
import {
  countUnreadMessages,
  getMessage,
  listMessages,
  type MessageFilter,
} from "@/lib/messages/queries";

export const metadata: Metadata = { title: "Messages" };

type SearchParams = Promise<{ id?: string | string[]; q?: string | string[]; filter?: string | string[] }>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function MessagesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const sp = await searchParams;
  const id = first(sp.id);
  const q = first(sp.q).trim().slice(0, 100);
  const filter: MessageFilter = first(sp.filter) === "unread" ? "unread" : "all";

  const [messages, selected, unreadCount] = await Promise.all([
    listMessages(q, filter),
    id ? getMessage(id) : Promise.resolve(null),
    countUnreadMessages(),
  ]);

  return (
    <div className="flex h-[calc(100svh-var(--header-height))] overflow-hidden md:h-[calc(100svh-var(--header-height)-1rem)]">
      <aside className={cn("w-full flex-col border-r md:flex md:w-80 lg:w-96", selected ? "hidden" : "flex")}>
        <MessageList
          messages={messages}
          selectedId={selected?.id}
          q={q}
          filter={filter}
          unreadCount={unreadCount}
        />
      </aside>
      <section className={cn("min-w-0 flex-1 flex-col md:flex", selected ? "flex" : "hidden")}>
        {selected ? (
          <MessageDetail key={selected.id} message={selected} backHref={messagesHref({ q, filter })} />
        ) : (
          <EmptyConversation total={messages.length} />
        )}
      </section>
    </div>
  );
}
