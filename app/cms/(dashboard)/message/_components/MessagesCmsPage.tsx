"use client";

import { useEffect, useState } from "react";
import { CmsPageContainer } from "@/app/cms/(dashboard)/_components/CmsPageContainer";
import { MessageDetail } from "./MessageDetail";
import { MessageInbox } from "./MessageInbox";
import { MessageStats } from "./MessageStats";
import { useDialog } from "@/hooks/useDialog";
import { useMessageInbox } from "@/hooks/useMessageInbox";
import type { ContactMessage } from "@/lib/data/message-data";
import { apiRequest } from "@/lib/api";

type ApiMessage = {
  id: number;
  name: string;
  email: string;
  message: string;
  received_at: string;
  is_read: boolean;
};

function mapApiMessage(message: ApiMessage): ContactMessage {
  return {
    id: String(message.id),
    name: message.name,
    email: message.email,
    message: message.message,
    receivedAt: message.received_at,
    isRead: message.is_read,
  };
}

export function MessagesCmsPage() {
  const inbox = useMessageInbox([]);
  const updateInboxMessages = inbox.loadMessages;

  const { confirmDelete, notify } = useDialog();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    apiRequest<ApiMessage[]>("/api/messages")
      .then((response) => {
        if (!isActive) return;

        updateInboxMessages(response.map(mapApiMessage));
        setError(null);
      })
      .catch((error: unknown) => {
        if (!isActive) return;

        setError(
          error instanceof Error ? error.message : "Failed to load messages.",
        );
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [reloadKey, updateInboxMessages]);

  const handleToggleRead = async (id: string) => {
    const message = inbox.messages.find((item) => item.id === id);
    if (!message) return;

    try {
      await apiRequest<ApiMessage>(`/api/messages/${id}/status`, {
        method: "PUT",
        body: { is_read: !message.isRead },
      });

      inbox.toggleRead(id);
    } catch (error) {
      notify({
        tone: "danger",
        title: "Update failed",
        description:
          error instanceof Error ? error.message : "Failed to update message.",
      });
    }
  };

  const handleDelete = async (id: string) => {
    const message = inbox.messages.find((item) => item.id === id);
    if (!message) return;

    if (!(await confirmDelete("message", `Message from ${message.name}`))) {
      return;
    }

    try {
      await apiRequest<void>(`/api/messages/${id}`, {
        method: "DELETE",
      });

      inbox.deleteMessage(id);
    } catch (error) {
      notify({
        tone: "danger",
        title: "Delete failed",
        description:
          error instanceof Error ? error.message : "Failed to delete message.",
      });
    }
  };

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setReloadKey((prev) => prev + 1);
  };

  return (
    <CmsPageContainer size="wide">
      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="rounded-xl border border-border bg-card/40 py-12 text-center text-sm text-text-secondary">
            Loading messages...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-border bg-card/40 p-6 text-center">
            <p className="mb-3 text-sm text-red-400">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-primary px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <MessageStats messages={inbox.messages} />

            <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start gap-4">
              <MessageInbox inbox={inbox} />

              <MessageDetail
                message={inbox.selectedMessage}
                onToggleRead={handleToggleRead}
                onDelete={handleDelete}
              />
            </div>
          </>
        )}
      </div>
    </CmsPageContainer>
  );
}
