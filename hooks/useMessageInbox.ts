import { useCallback, useState } from "react";
import { usePagination } from "@/hooks/usePagination";
import type { ContactMessage } from "@/lib/data/message-data";
import { sortMessagesNewestFirst } from "@/lib/utils/message";

export const MESSAGES_PER_PAGE = 5;

export type MessageFilter = "all" | "unread" | "read";

export type MessageInboxState = ReturnType<typeof useMessageInbox>;

function matchesFilter(message: ContactMessage, filter: MessageFilter) {
  if (filter === "unread") return !message.isRead;
  if (filter === "read") return message.isRead;
  return true;
}

function matchesQuery(message: ContactMessage, query: string) {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return true;

  return [message.name, message.email ?? "", message.message]
    .join(" ")
    .toLowerCase()
    .includes(keyword);
}

export function useMessageInbox(initialMessages: ContactMessage[]) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<MessageFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    sortMessagesNewestFirst(initialMessages)[0]?.id ?? null,
  );

  const inboxMessages = sortMessagesNewestFirst(messages);

  const unreadCount = inboxMessages.filter((message) => !message.isRead).length;

  const filteredMessages = inboxMessages.filter(
    (message) => matchesFilter(message, filter) && matchesQuery(message, query),
  );

  const {
    pagedItems: pagedMessages,
    currentPage,
    totalPages,
    setPage,
  } = usePagination(filteredMessages, MESSAGES_PER_PAGE);

  const selectedMessage =
    inboxMessages.find((message) => message.id === selectedId) ?? null;

  const loadMessages = useCallback((nextMessages: ContactMessage[]) => {
    const sortedMessages = sortMessagesNewestFirst(nextMessages);

    setMessages(sortedMessages);
    setSelectedId(sortedMessages[0]?.id ?? null);
  }, []);

  const updateMessage = (id: string, changes: Partial<ContactMessage>) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, ...changes } : message,
      ),
    );
  };

  const changeFilter = (nextFilter: MessageFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const changeQuery = (nextQuery: string) => {
    setQuery(nextQuery);
    setPage(1);
  };

  const toggleRead = (id: string) => {
    const target = messages.find((message) => message.id === id);
    if (target) updateMessage(id, { isRead: !target.isRead });
  };

  const deleteMessage = (id: string) => {
    const nextMessage = inboxMessages.find((message) => message.id !== id);

    if (selectedId === id) {
      setSelectedId(nextMessage?.id ?? null);
    }

    setMessages((prev) => prev.filter((message) => message.id !== id));
  };

  return {
    messages,
    pagedMessages,
    selectedMessage,
    unreadCount,
    filter,
    query,
    currentPage,
    totalPages,
    changeFilter,
    changeQuery,
    setPage,
    selectMessage: setSelectedId,
    loadMessages,
    updateMessage,
    toggleRead,
    deleteMessage,
  };
}
