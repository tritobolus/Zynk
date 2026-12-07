import React from "react";
import { useCC } from "../../../context/Context";
import { SearchChats } from "../../../config/SearchChats";
import { Card } from "@/components/ui/card";
import { ChatListItem } from "./ChatListItem";

export const All = ({ tabData }) => {
  const {
    setCurrentRightWindow,
    setCurrentRightWindowType,
    currentRightWindow,
    onlineUsers,
    userId,
    lastPrivateChats,
    lastGroupChats,
    users,
    query,
    unreadCounts,
    typingUsers,
    avatarShapeClass,
  } = useCC();

  const chatMap = new Map();

  lastPrivateChats?.forEach((chat) => {
    chat.members?.forEach((id) => {
      if (id !== userId) {
        chatMap.set(id, chat);
      }
    });
  });

  lastGroupChats?.forEach((chat) => {
    chatMap.set(chat.groupId, chat);
  });

  const filteredTabData = tabData.filter((item) => {
    if (item.username) return true;
    return item.members?.includes(userId);
  });

  const sortedUsers = [...filteredTabData]
    .filter((item) => item._id !== userId)
    .sort((a, b) => {
      const chatA = chatMap.get(a._id);
      const chatB = chatMap.get(b._id);

      const timeA = chatA?.lastMessageTime
        ? new Date(chatA.lastMessageTime).getTime()
        : 0;
      const timeB = chatB?.lastMessageTime
        ? new Date(chatB.lastMessageTime).getTime()
        : 0;

      return timeB - timeA;
    });

  const filteredUsers = query
    ? SearchChats(sortedUsers, query).map((r) => r.item)
    : sortedUsers;

  if (filteredUsers.length === 0) {
    return <p className="text-center text-text-muted mt-20">No users found</p>;
  }

  return (
    <Card className="bg-surface py-0 gap-0 ring-1 ring-border-color overflow-hidden divide-y divide-border-subtle">
      {filteredUsers.map((item) => {
        const chat = chatMap.get(item._id);
        const isGroup = !item.username;
        const unreadCount = unreadCounts[item._id] || 0;

        const senderName =
          isGroup && chat
            ? chat.lastMessageSenderId === userId
              ? "You"
              : users.find((u) => u._id === chat.lastMessageSenderId)?.username ||
                "Unknown"
            : null;

        const isLastMessageSeen = (() => {
          if (!chat || String(chat.lastMessageSenderId) !== String(userId)) {
            return false;
          }
          if (isGroup) {
            if (!item.members) return false;
            const otherMembers = item.members.filter(
              (id) => String(id) !== String(userId)
            );
            return (
              otherMembers.length > 0 &&
              otherMembers.every((id) =>
                chat.lastMessageSeenBy?.some((m) => String(m) === String(id))
              )
            );
          }
          return chat.lastMessageSeen;
        })();

        const isItemTyping = (() => {
          if (isGroup) {
            const groupTyping = typingUsers[item._id] || {};
            return Object.values(groupTyping).some((u) => u.isTyping);
          }
          return typingUsers[item._id]?.isTyping;
        })();

        return (
          <ChatListItem
            key={item._id}
            name={item.username || item.groupName}
            profileImage={item.profileImage}
            isGroup={isGroup}
            showGroupBadge={true}
            isOnline={!isGroup && onlineUsers.includes(item._id)}
            isActive={currentRightWindow === item._id}
            avatarShapeClass={avatarShapeClass}
            chat={chat}
            currentUserId={userId}
            senderName={senderName}
            isLastMessageSeen={isLastMessageSeen}
            isTyping={isItemTyping}
            unreadCount={unreadCount}
            onClick={() => {
              setCurrentRightWindow(item._id);
              setCurrentRightWindowType(item.username ? "private" : "group");
            }}
          />
        );
      })}
    </Card>
  );
};
