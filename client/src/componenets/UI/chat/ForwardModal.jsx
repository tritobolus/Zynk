import React, { useState } from "react";
import { IoSearch, IoArrowRedo } from "react-icons/io5";
import { useCC } from "../../../context/Context";
import { SearchChats } from "../../../config/SearchChats";
import axios from "axios";
import { BACKEND_URL } from "../../../constants";
import { socket } from "../../../socket/socket";
import { playSendSound } from "../../../utils/sound";
import { Avatar } from "../Avatar";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export const ForwardModal = ({ messageToForward, onClose }) => {
  const { users, groups, userId, setLastPrivateChats, setLastGroupChats } = useCC();
  const [query, setQuery] = useState("");
  const [selectedTargets, setSelectedTargets] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const allTargets = [
    ...users
      .filter((u) => u._id !== userId)
      .map((u) => ({ id: u._id, username: u.username, name: u.username, image: u.profileImage, type: "private" })),
    ...groups
      .filter((g) => g.adminId === userId || g.members?.includes(userId))
      .map((g) => ({ id: g._id, groupName: g.groupName, name: g.groupName, image: g.profileImage, type: "group" })),
  ];

  const filteredTargets = query
    ? SearchChats(allTargets, query).map((r) => r.item)
    : allTargets;

  const toggleSelectTarget = (target) => {
    setSelectedTargets((prev) => {
      const exists = prev.some((t) => t.id === target.id);
      if (exists) {
        return prev.filter((t) => t.id !== target.id);
      } else {
        return [...prev, target];
      }
    });
  };

  const handleForward = async () => {
    if (selectedTargets.length === 0) return;
    setIsSending(true);

    const isForwardedFlag =
      messageToForward?.senderId !== userId || messageToForward?.isForwarded === true;

    try {
      for (const target of selectedTargets) {
        if (target.type === "private") {
          const res = await axios.post(BACKEND_URL + "/message/sendPrivateMessage", {
            senderId: userId,
            receiverId: target.id,
            message: messageToForward.message,
            messageType: "privateMessage",
            isMedia: messageToForward.isMedia || false,
            isAudio: messageToForward.isAudio || false,
            isForwarded: isForwardedFlag,
          });

          socket.emit("sendMessage", res.data.responce);

          setLastPrivateChats((prev) => {
            const exists = prev.find((chat) => chat._id === res.data.responce.chatId);
            if (exists) {
              return prev.map((chat) =>
                chat._id === res.data.responce.chatId
                  ? {
                      ...chat,
                      lastMessage: messageToForward.message,
                      lastMessageSenderId: userId,
                      isMedia: messageToForward.isMedia,
                      isAudio: messageToForward.isAudio,
                      lastMessageTime: new Date(),
                    }
                  : chat
              );
            }
            return [
              {
                _id: res.data.responce.chatId,
                members: [res.data.responce.senderId, res.data.responce.receiverId],
                lastMessage: messageToForward.message,
                lastMessageSenderId: res.data.responce.senderId,
                isMedia: messageToForward.isMedia,
                isAudio: messageToForward.isAudio,
                isGroup: false,
                lastMessageTime: new Date(),
              },
              ...prev,
            ];
          });
        } else if (target.type === "group") {
          const res = await axios.post(BACKEND_URL + "/message/sendGroupMessage", {
            senderId: userId,
            groupId: target.id,
            message: messageToForward.message,
            messageType: "groupMessage",
            isMedia: messageToForward.isMedia || false,
            isAudio: messageToForward.isAudio || false,
            isForwarded: isForwardedFlag,
          });

          socket.emit("sendMessage", res.data.responce);

          setLastGroupChats((prev) => {
            const exists = prev.find((chat) => chat._id === res.data.updatedChat._id);
            if (exists) {
              return prev.map((chat) =>
                chat._id === res.data.updatedChat._id
                  ? {
                      ...chat,
                      lastMessage: messageToForward.message,
                      lastMessageSenderId: userId,
                      isMedia: messageToForward.isMedia,
                      isAudio: messageToForward.isAudio,
                      lastMessageTime: new Date(),
                    }
                  : chat
              );
            }
            return [
              {
                _id: res.data.updatedChat._id,
                groupId: target.id,
                lastMessage: messageToForward.message,
                lastMessageSenderId: userId,
                isMedia: messageToForward.isMedia,
                isAudio: messageToForward.isAudio,
                isGroup: true,
                lastMessageTime: new Date(),
              },
              ...prev,
            ];
          });
        }
      }

      playSendSound();
      onClose();
    } catch (error) {
      console.log("Error forwarding message:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={!!messageToForward} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl p-0 gap-0 overflow-hidden bg-surface text-text-base border-border-color h-[500px] flex flex-col">
        <DialogHeader className="px-5 py-4 border-b border-border-color">
          <DialogTitle className="flex items-center gap-x-2 text-lg font-bold">
            <IoArrowRedo className="text-primary text-xl" />
            <span>Forward message to...</span>
          </DialogTitle>
        </DialogHeader>

        {/* Message Preview */}
        <div className="px-5 py-2.5 bg-primary-light/40 border-b border-border-color flex items-center gap-x-3">
          <div className="w-1 h-8 bg-primary rounded-full" />
          <div className="text-xs overflow-hidden text-ellipsis whitespace-nowrap flex-1">
            <span className="font-semibold text-primary">Forwarding: </span>
            {messageToForward?.isMedia ? (
              <span className="italic text-text-muted">📷 Photo</span>
            ) : messageToForward?.isAudio ? (
              <span className="italic text-text-muted">🎤 Voice note</span>
            ) : (
              <span className="text-text-base">"{messageToForward?.message}"</span>
            )}
          </div>
        </div>

        {/* Search Input */}
        <div className="p-3">
          <div className="relative">
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search contacts or groups..."
              className="w-full py-2 pl-9 pr-4 text-sm rounded-xl border-border-color bg-input-bg text-text-base focus-visible:border-primary focus-visible:ring-primary-subtle"
            />
            <IoSearch className="absolute left-3 top-2.5 text-text-dim text-base" />
          </div>
        </div>

        {/* List of Contacts */}
        <ScrollArea className="flex-1 min-h-0 px-3">
          <div className="space-y-1 pb-2">
            {filteredTargets.length === 0 ? (
              <div className="py-16 text-center text-sm text-text-muted">
                No contacts or groups found
              </div>
            ) : (
              filteredTargets.map((target) => {
                const isSelected = selectedTargets.some((t) => t.id === target.id);
                return (
                  <div
                    key={target.id}
                    onClick={() => toggleSelectTarget(target)}
                    className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition ${
                      isSelected ? "bg-primary-light" : "hover:bg-sidebar-hover"
                    }`}
                  >
                    <div className="flex items-center gap-x-3">
                      <Avatar
                        src={target.image}
                        name={target.name}
                        className="w-10 h-10"
                        shapeClass="rounded-full"
                      />
                      <div>
                        <p className="font-semibold text-sm">{target.name}</p>
                        <Badge
                          variant="secondary"
                          className="text-[10px] uppercase font-bold bg-surface-2 text-text-dim px-1.5 py-0 h-4"
                        >
                          {target.type}
                        </Badge>
                      </div>
                    </div>

                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleSelectTarget(target)}
                      onClick={(e) => e.stopPropagation()}
                      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary cursor-pointer"
                    />
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="p-4 border-t border-border-color flex-row justify-between sm:justify-between items-center bg-surface">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-sm font-medium rounded-xl text-text-muted hover:bg-sidebar-hover cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleForward}
            disabled={selectedTargets.length === 0 || isSending}
            className="px-5 text-sm font-semibold rounded-xl text-white bg-primary hover:bg-primary-hover active:scale-95 shadow-md flex items-center gap-x-2 cursor-pointer"
          >
            <IoArrowRedo />
            {isSending ? "Sending..." : `Send (${selectedTargets.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
