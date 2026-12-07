import React from "react";
import { IoCheckmarkDoneSharp } from "react-icons/io5";
import { Avatar } from "../Avatar";
import { Badge } from "@/components/ui/badge";

const formatChatDateLabel = (chat) => {
  if (!chat || !chat.lastMessageTime) return "";

  const messageDate = new Date(chat.lastMessageTime);
  const today = new Date();

  const todayDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const msgDate = new Date(
    messageDate.getFullYear(),
    messageDate.getMonth(),
    messageDate.getDate()
  );

  const diffDays = (todayDate - msgDate) / (1000 * 60 * 60 * 24);

  if (diffDays === 0) {
    return messageDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (diffDays === 1) return "Yesterday";

  return messageDate.toLocaleDateString("en-GB");
};

const getChatMessagePreview = (chat) => {
  if (!chat) return "No messages yet";
  if (chat.isMedia) return "sent a photo";
  if (chat.isAudio) return "sent an audio";
  return chat.lastMessage;
};

export const ChatListItem = ({
  name,
  profileImage,
  isGroup = false,
  showGroupBadge = false,
  isOnline = false,
  isActive = false,
  avatarShapeClass,
  chat,
  currentUserId,
  senderName,
  isLastMessageSeen = false,
  isTyping = false,
  unreadCount = 0,
  onClick,
}) => {
  const time = formatChatDateLabel(chat);
  const previewText = getChatMessagePreview(chat);
  const isSentByMe = chat && String(chat.lastMessageSenderId) === String(currentUserId);

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-x-3 px-3.5 py-3 hover:bg-surface-hover cursor-pointer transition-colors ${
        isActive ? "bg-sidebar-active" : ""
      }`}
    >
      <Avatar
        src={profileImage}
        name={name}
        shapeClass={avatarShapeClass}
        borderClass="border-2 border-primary-subtle"
        className="h-11 w-11 text-base"
        showStatus={!isGroup}
        isOnline={isOnline}
        statusClassName="h-3 w-3 border-2 border-surface"
      />

      <div className="flex flex-col w-full min-w-0">
        <div className="flex justify-between items-center gap-x-2 w-full">
          <div className="flex items-center gap-x-1.5 min-w-0">
            <p
              className={`text-[15px] truncate ${
                unreadCount > 0 ? "font-semibold text-text-base" : "font-semibold text-text-base"
              }`}
            >
              {name}
            </p>
            {showGroupBadge && isGroup && (
              <Badge className="bg-primary-light text-primary border-0 text-[11px] font-medium px-2 py-0 h-5 rounded-full shrink-0">
                Group
              </Badge>
            )}
          </div>

          {time && (
            <p
              className={`text-[11px] whitespace-nowrap shrink-0 ${
                unreadCount > 0 ? "text-primary font-medium" : "text-text-dim"
              }`}
            >
              {time}
            </p>
          )}
        </div>

        <div className="flex justify-between items-center w-full mt-0.5 gap-x-2">
          <div
            className={`text-[13px] flex items-center gap-x-1 min-w-0 ${
              unreadCount > 0 ? "font-medium text-text-base" : "text-text-muted"
            }`}
          >
            {isTyping ? (
              <span className="text-emerald-600 font-medium italic">typing...</span>
            ) : (
              <>
                {isSentByMe && (
                  <IoCheckmarkDoneSharp
                    className={`text-sm shrink-0 ${
                      isLastMessageSeen ? "text-primary" : "text-text-muted"
                    }`}
                  />
                )}
                <span className="truncate">
                  {chat
                    ? isGroup
                      ? isSentByMe
                        ? previewText
                        : `${senderName || "Unknown"}: ${previewText}`
                      : previewText
                    : "No messages yet"}
                </span>
              </>
            )}
          </div>

          {unreadCount > 0 && (
            <Badge className="bg-primary text-white text-[11px] font-semibold px-1.5 py-0 h-[18px] min-w-[18px] justify-center rounded-full shrink-0 border-0">
              {unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
};
