import { useCallback, useEffect, useState } from "react";
import type { ContactMessage } from "@/lib/data/message-data";
import { apiRequest } from "@/lib/api";
import { sortMessagesNewestFirst } from "@/lib/utils/message";

type MessageApiResponse = {
  id: string;
  name: string;
  email: string;
  message: string;
  received_at: string;
  is_read: boolean;
};

const NOTIFICATIONS_LIMIT = 4;

function mapMessage(message: MessageApiResponse): ContactMessage {
  return {
    id: message.id,
    name: message.name,
    email: message.email,
    message: message.message,
    receivedAt: message.received_at,
    isRead: message.is_read,
  };
}

export function useMessageNotifications() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarking, setIsMarking] = useState(false);

  const loadMessages = useCallback(async () => {
    try {
      const response = await apiRequest<MessageApiResponse[]>("/api/messages");

      setMessages(response.map(mapMessage));
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchMessages() {
      try {
        const response =
          await apiRequest<MessageApiResponse[]>("/api/messages");

        if (isMounted) {
          setMessages(response.map(mapMessage));
        }
      } catch (error) {
        console.error("Failed to load notifications:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchMessages();

    return () => {
      isMounted = false;
    };
  }, []);

  const markAllAsRead = async () => {
    const unreadMessages = messages.filter((message) => !message.isRead);

    if (unreadMessages.length === 0) return;

    setIsMarking(true);

    try {
      await Promise.all(
        unreadMessages.map((message) =>
          apiRequest(`/api/messages/${message.id}/status`, {
            method: "PUT",
            body: { is_read: true },
          }),
        ),
      );

      setMessages((previous) =>
        previous.map((message) => ({
          ...message,
          isRead: true,
        })),
      );
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
      await loadMessages();
    } finally {
      setIsMarking(false);
    }
  };

  const unreadCount = messages.filter((message) => !message.isRead).length;

  const recentMessages = sortMessagesNewestFirst(messages).slice(
    0,
    NOTIFICATIONS_LIMIT,
  );

  return {
    messages,
    unreadCount,
    recentMessages,
    isLoading,
    isMarking,
    markAllAsRead,
  };
}
