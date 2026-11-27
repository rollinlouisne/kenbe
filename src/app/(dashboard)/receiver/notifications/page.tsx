"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Clock, Mail, MailOpen } from "lucide-react";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";

interface ReceiverMessage {
  id: string;
  senderName: string;
  timestamp: string;
  message: string;
  locationAddress: string;
  workingHours: string;
  pickupId: string;
  read: boolean;
}

export default function ReceiverNotificationsPage() {
  const [messages, setMessages] = useState<ReceiverMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadNotifications() {
      try {
        const data = await fetchJson<{ messages?: ReceiverMessage[] }>(
          "/api/receiver/notifications",
        );
        setMessages(data.messages || []);
      } catch (err) {
        setError(getApiErrorMessage(err, "Unable to load pickup messages."));
      } finally {
        setLoading(false);
      }
    }
    loadNotifications();
  }, []);

  const formatDateTime = (iso: string) => {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="kenbe-card p-8">
          <p className="text-sm font-semibold text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <Link
          href="/receiver/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Pickup Messages
        </h1>
        <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
          Instructions from senders about where to collect your items
        </p>
      </div>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="kenbe-card p-8 text-center text-sm text-[var(--kenbe-muted)]">
            No pickup messages found.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`kenbe-card p-5 ${
                !msg.read ? "border-l-4 border-l-kenbe-accent" : ""
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {msg.read ? (
                    <MailOpen className="h-4 w-4 text-[var(--kenbe-muted)]" />
                  ) : (
                    <Mail className="h-4 w-4 text-kenbe-dark" />
                  )}
                  <span className="font-semibold text-sm">{msg.senderName}</span>
                  {!msg.read && (
                    <span className="rounded-full bg-[var(--kenbe-surface-hover)] px-2 py-0.5 text-[10px] font-bold text-kenbe-dark">
                      New
                    </span>
                  )}
                </div>
                <span className="text-xs text-[var(--kenbe-muted)]">
                  {formatDateTime(msg.timestamp)}
                </span>
              </div>

              {/* Message */}
              <p className="text-sm leading-relaxed mb-4">{msg.message}</p>

              {/* Details grid */}
              <div className="rounded-lg bg-[var(--kenbe-surface-elevated)] p-4 space-y-2">
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="h-4 w-4 shrink-0 text-[var(--kenbe-muted)] mt-0.5" />
                  <div>
                    <div className="font-semibold text-xs text-[var(--kenbe-muted)] uppercase tracking-wider mb-0.5">
                      Location
                    </div>
                    <div>{msg.locationAddress}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <Clock className="h-4 w-4 shrink-0 text-[var(--kenbe-muted)] mt-0.5" />
                  <div>
                    <div className="font-semibold text-xs text-[var(--kenbe-muted)] uppercase tracking-wider mb-0.5">
                      Working Hours
                    </div>
                    <div>{msg.workingHours}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--kenbe-border)]">
                  <div>
                    <div className="text-xs text-[var(--kenbe-muted)]">Pickup ID</div>
                    <div className="font-mono font-bold">{msg.pickupId}</div>
                  </div>
                  <Link
                    href={`/receiver/qr?code=${msg.pickupId}`}
                    className="kenbe-btn-primary !px-4 !py-2 text-xs"
                  >
                    Show QR
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
