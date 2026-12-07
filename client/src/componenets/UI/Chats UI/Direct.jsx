import React from "react";
import { useCC } from "../../../context/Context";
import { SearchChats } from "../../../config/SearchChats";
import { Card } from "@/components/ui/card";
import { ChatListItem } from "./ChatListItem";

export const Direct = ({ tabData }) => {
  const {
    setCurrentRightWindow,
    setCurrentRightWindowType,
    currentRightWindow,
    onlineUsers,
    userId,
    lastPrivateChats,
    query,
    unreadCounts,
    typingUsers,
    avatarShapeClass,
  } = useCC();

  const chatMap = new Map();
  lastPrivateChats?.forEach((chat) => {
    chat.members?.forEach((id) => {
      chatMap.set(id, chat);
    });
  });

  const sortedUsers = [...tabData]
    .filter((user) => user._id !== userId)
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
      {filteredUsers.map((user) => {
        const chat = lastPrivateChats.find((c) => c.members?.includes(user._id));
        const unreadCount = unreadCounts[user._id] || 0;
        const isLastMessageSeen =
          chat && String(chat.lastMessageSenderId) === String(userId)
            ? chat.lastMessageSeen
            : false;
        const isItemTyping = typingUsers[user._id]?.isTyping;

        return (
          <ChatListItem
            key={user._id}
            name={user.username}
            profileImage={user.profileImage}
            isGroup={false}
            isOnline={onlineUsers.includes(user._id)}
            isActive={currentRightWindow === user._id}
            avatarShapeClass={avatarShapeClass}
            chat={chat}
            currentUserId={userId}
            isLastMessageSeen={isLastMessageSeen}
            isTyping={isItemTyping}
            unreadCount={unreadCount}
            onClick={() => {
              setCurrentRightWindow(user._id);
              setCurrentRightWindowType("private");
            }}
          />
        );
      })}
    </Card>
  );
};
