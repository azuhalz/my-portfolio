"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { apiRequest, ApiError } from "@/lib/api";

type MessageFormData = {
  name: string;
  email: string;
  message: string;
};

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setStatus(null);

    const request: MessageFormData = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    };

    try {
      await apiRequest("/api/messages", {
        method: "POST",
        body: request,
      });

      setName("");
      setEmail("");
      setMessage("");

      setStatus({
        type: "success",
        message: "Your message has been sent successfully!",
      });
    } catch (error) {
      console.error("Failed to send message:", error);

      setStatus({
        type: "error",
        message:
          error instanceof ApiError
            ? error.message
            : "Failed to send your message. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full bg-card border border-border rounded-lg px-4 py-3 text-white placeholder:text-text-secondary focus:outline-none focus:border-primary transition-colors disabled:opacity-50";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input
        type="text"
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={inputClass}
        required
        maxLength={100}
        disabled={isSubmitting}
      />

      <input
        type="email"
        placeholder="Your Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={inputClass}
        required
        maxLength={255}
        disabled={isSubmitting}
      />

      <textarea
        placeholder="Your Message"
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className={inputClass}
        required
        maxLength={5000}
        disabled={isSubmitting}
      />

      {status && (
        <p
          role="status"
          aria-live="polite"
          className={
            status.type === "success"
              ? "text-green-400 text-sm"
              : "text-red-400 text-sm"
          }
        >
          {status.message}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Sending..." : "Send Message →"}
      </Button>
    </form>
  );
}
