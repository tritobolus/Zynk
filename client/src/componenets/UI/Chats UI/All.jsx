import React from "react";
import { useCC } from "../../../context/Context";
import { SearchChats } from "../../../config/SearchChats";
import { IoCheckmarkDoneSharp } from "react-icons/io5";
import { Avatar } from "../Avatar";
import { Badge } from "@/components/ui/badge";

export const All = ({ tabData }) => {
  const {
    setCurrentRightWindow,
    setCurrentRightWindowType,
    currentRightWindow,
    onlineUsers,
    loginUser,
    userId,
    lastPrivateChats,
    lastGroupChats,
    users,
    query,
    unreadCounts,
    typingUsers,
    avatarShapeClass,
  } = useCC();

  // Combined chatMap
  const chatMap = new Map();

  // private
  lastPrivateChats?.forEach((chat) => {
    chat.members?.forEach((id) => {
      if (id !== userId) {
        chatMap.set(id, chat);
      }
    });
  });

  // group
  lastGroupChats?.forEach((chat) => {
    chatMap.set(chat.groupId, chat);
  });

  // keep only groups where user is a member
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

  return (
    <>
      <div className="flex flex-col">
        {filteredUsers.length === 0 ? (
          <p className="text-center text-text-muted mt-20 mr-3">No users found</p>
        ) : (
          filteredUsers.map((user) => {
            const chat = chatMap.get(user._id);
            const isGroup = !user.username;
            const unreadCount = unreadCounts[user._id] || 0;

            const sender =
              isGroup && chat
                ? chat.lastMessageSenderId === userId
                  ? "You"
                  : users.find((u) => u._id === chat.lastMessageSenderId)
                      ?.username || "Unknown"
                : null;

            const message = !chat
              ? "No messages yet"
              : chat.isMedia
              ? "sent a photo"
              : chat.isAudio
              ? "sent an audio"
              : chat.lastMessage.length <= 15
              ? chat.lastMessage
              : chat.lastMessage.substring(0, 15) + "...";

            const formatDateLabel = (chat) => {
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

              if (diffDays === 0)
                return new Date(chat?.lastMessageTime).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                });

              if (diffDays === 1) return "Yesterday";

              return messageDate.toLocaleDateString("en-GB");
            };

            const time = formatDateLabel(chat);

            const isLastMessageSeen = (() => {
              if (!chat || String(chat.lastMessageSenderId) !== String(userId)) return false;
              if (isGroup) {
                if (!user.members) return false;
                const otherMembers = user.members.filter((id) => String(id) !== String(userId));
                return otherMembers.length > 0 && otherMembers.every((id) => chat.lastMessageSeenBy?.some(m => String(m) === String(id)));
              }
              return chat.lastMessageSeen;
            })();

            const isItemTyping = (() => {
              if (isGroup) {
                const groupTyping = typingUsers[user._id] || {};
                return Object.values(groupTyping).some((u) => u.isTyping);
              }
              return typingUsers[user._id]?.isTyping;
            })();

            return (
              <div
                onClick={() => {
                  setCurrentRightWindow(user._id);
                  setCurrentRightWindowType(
                    user.username ? "private" : "group"
                  );
                }}
                key={user._id}
                className={`flex items-center gap-x-3 hover:bg-sidebar-hover ${
                  currentRightWindow === user._id ? "bg-sidebar-active" : ""
                } p-2 rounded-xl hover:cursor-pointer transition-all duration-100`}
              >
                <div className="relative flex-shrink-0">
                  <Avatar
                    src={user.profileImage}
                    name={user.username || user.groupName}
                    shapeClass={avatarShapeClass}
                    className="h-12 w-12 text-base hover:scale-105 transition"
                  />

                  {!isGroup && (
                    <div className="absolute top-8 right-0 flex items-center gap-2">
                      <span
                        className={`h-3 w-3 rounded-full border-2 ${
                          onlineUsers.includes(user._id)
                            ? "bg-green-500"
                            : "bg-text-dim"
                        } border-sidebar`}
                      ></span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col w-full min-w-0">
                  <div className="flex justify-between items-baseline w-full">
                    <p className={`text-[15px] truncate ${unreadCount > 0 ? "font-semibold text-text-base" : "font-medium text-text-base"}`}>
                      {user.username || user.groupName}
                    </p>

                    {time && (
                      <p className={`text-[11px] whitespace-nowrap ml-2 shrink-0 ${unreadCount > 0 ? "text-primary font-medium" : "text-text-dim"}`}>
                        {time}
                      </p>
                    )}
                  </div>

                  {/* Last message and unread badge */}
                  <div className="flex justify-between items-center w-full mt-0.5">
                    <div className={`text-[13px] flex items-center gap-x-1 min-w-0 ${unreadCount > 0 ? "font-medium text-text-base" : "text-text-muted"}`}>
                      {isItemTyping ? (
                        <span className="text-emerald-500 font-medium italic">typing...</span>
                      ) : (
                        <>
                          {chat && chat.lastMessageSenderId === userId && (
                            <IoCheckmarkDoneSharp
                              className={`text-sm shrink-0 ${
                                isLastMessageSeen ? "text-seen-tick" : "text-text-muted"
                              }`}
                            />
                          )}
                          <span className="truncate">
                            {chat
                              ? isGroup
                                ? chat.lastMessageSenderId === userId
                                  ? message
                                  : `${sender}: ${message}`
                                : message
                              : "No messages yet"}
                          </span>
                        </>
                      )}
                    </div>

                    {unreadCount > 0 && (
                      <Badge className="bg-primary text-white text-[11px] font-semibold px-1.5 py-0 h-[18px] min-w-[18px] justify-center rounded-full ml-2 shrink-0 border-0">
                        {unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
};
