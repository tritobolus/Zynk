import React from "react";
import { useCC } from "../../../context/Context";
import { SearchChats } from "../../../config/SearchChats";
import { Card } from "@/components/ui/card";
import { ChatListItem } from "./ChatListItem";

export const Groups = ({ tabData }) => {
  const {
    setCurrentRightWindow,
    setCurrentRightWindowType,
    currentRightWindow,
    loginUser,
    lastGroupChats,
    users,
    query,
    unreadCounts,
    typingUsers,
    avatarShapeClass,
  } = useCC();

  const userMap = {};
  users.forEach((user) => {
    userMap[user._id] = user.username;
  });

  const sortedGroups = [...tabData].sort((a, b) => {
    const chatA = lastGroupChats.find(
      (chat) => chat.groupId?.toString() === a._id?.toString()
    );
    const chatB = lastGroupChats.find(
      (chat) => chat.groupId?.toString() === b._id?.toString()
    );

    const timeA = chatA?.lastMessageTime
      ? new Date(chatA.lastMessageTime).getTime()
      : 0;
    const timeB = chatB?.lastMessageTime
      ? new Date(chatB.lastMessageTime).getTime()
      : 0;

    return timeB - timeA;
  });

  const filteredGroups = query
    ? SearchChats(sortedGroups, query).map((r) => r.item)
    : sortedGroups;

  if (filteredGroups.length === 0) {
    return <p className="text-center text-text-muted mt-20">No groups found</p>;
  }

  return (
    <Card className="bg-surface py-0 gap-0 ring-1 ring-border-color overflow-hidden divide-y divide-border-subtle">
      {filteredGroups.map((group) => {
        const chat = lastGroupChats.find(
          (c) => c.groupId?.toString() === group._id?.toString()
        );
        const unreadCount = unreadCounts[group._id] || 0;
        const senderName =
          chat?.lastMessageSenderId === loginUser?._id
            ? "You"
            : userMap[chat?.lastMessageSenderId];

        const isLastMessageSeen = (() => {
          if (!chat || String(chat.lastMessageSenderId) !== String(loginUser?._id)) {
            return false;
          }
          if (!group.members) return false;
          const otherMembers = group.members.filter(
            (id) => String(id) !== String(loginUser?._id)
          );
          return (
            otherMembers.length > 0 &&
            otherMembers.every((id) =>
              chat.lastMessageSeenBy?.some((m) => String(m) === String(id))
            )
          );
        })();

        const groupTyping = typingUsers[group._id] || {};
        const isItemTyping = Object.values(groupTyping).some((u) => u.isTyping);

        return (
          <ChatListItem
            key={group._id}
            name={group.groupName}
            profileImage={group.profileImage}
            isGroup={true}
            showGroupBadge={true}
            isActive={currentRightWindow === group._id}
            avatarShapeClass={avatarShapeClass}
            chat={chat}
            currentUserId={loginUser?._id}
            senderName={senderName}
            isLastMessageSeen={isLastMessageSeen}
            isTyping={isItemTyping}
            unreadCount={unreadCount}
            onClick={() => {
              setCurrentRightWindow(group._id);
              setCurrentRightWindowType("group");
            }}
          />
        );
      })}
    </Card>
  );
};
