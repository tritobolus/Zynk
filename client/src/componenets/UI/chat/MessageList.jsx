import React from "react";
import { MessageItem } from "./MessageItem";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const MessageSkeleton = () => (
  <div className="space-y-4 px-2 py-4">
    <div className="flex justify-start">
      <Skeleton className="h-10 w-48 bg-surface border border-border-color rounded-2xl" />
    </div>
    <div className="flex justify-end">
      <Skeleton className="h-12 w-64 bg-primary/20 rounded-2xl" />
    </div>
    <div className="flex justify-start">
      <Skeleton className="h-8 w-36 bg-surface border border-border-color rounded-2xl" />
    </div>
    <div className="flex justify-end">
      <Skeleton className="h-10 w-44 bg-primary/20 rounded-2xl" />
    </div>
  </div>
);

const getDateLabel = (dateStr) => {
  const messageDate = new Date(dateStr);
  const today = new Date();

  const toMidnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = (toMidnight(today) - toMidnight(messageDate)) / (1000 * 60 * 60 * 24);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return messageDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const isSameDay = (dateA, dateB) => {
  const a = new Date(dateA);
  const b = new Date(dateB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const DateDivider = ({ label }) => (
  <div className="flex items-center justify-center my-4">
    <Badge
      variant="outline"
      className="px-4 py-1 rounded-full text-xs font-semibold shadow-xs bg-surface text-text-muted border-border-color h-auto"
    >
      {label}
    </Badge>
  </div>
);

export const MessageList = ({
  messages,
  messageLoading,
  chatRef,
  userId,
  users,
  currentRightWindowType,
  onForwardMessage,
  group,
  searchMessageQuery,
  onReactToMessage,
}) => {
  const filteredMessages = messages.filter((message) => {
    if (!searchMessageQuery) return true;
    if (message.isMedia || message.isAudio) return false;
    return message.message?.toLowerCase().includes(searchMessageQuery.toLowerCase());
  });

  return (
    <div
      ref={chatRef}
      className="hide-scrollbar flex-1 overflow-y-auto px-4 py-4 space-y-1 bg-chat-bg transition-all duration-300"
    >
      {messageLoading ? (
        <MessageSkeleton />
      ) : filteredMessages.length === 0 ? (
        <p className="text-center py-10 text-sm text-text-muted">
          {searchMessageQuery
            ? "No messages match your search."
            : "You haven't started conversation yet"}
        </p>
      ) : (
        filteredMessages.map((message, index) => {
          const prevMessage = filteredMessages[index - 1];
          const showDivider =
            index === 0 || !isSameDay(message.createdAt, prevMessage?.createdAt);

          return (
            <React.Fragment key={message._id || index}>
              {showDivider && <DateDivider label={getDateLabel(message.createdAt)} />}
              <MessageItem
                message={message}
                index={index}
                messages={filteredMessages}
                userId={userId}
                users={users}
                currentRightWindowType={currentRightWindowType}
                onForwardMessage={onForwardMessage}
                group={group}
                onReactToMessage={onReactToMessage}
              />
            </React.Fragment>
          );
        })
      )}
    </div>
  );
};
