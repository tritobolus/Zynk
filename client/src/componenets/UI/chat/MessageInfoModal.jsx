import React, { useEffect, useState } from "react";
import { IoCheckmarkDoneSharp, IoTimeOutline } from "react-icons/io5";
import { useCC } from "../../../context/Context";
import axios from "axios";
import { BACKEND_URL } from "../../../constants";
import { Avatar } from "../Avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export const MessageInfoModal = ({ message, group, onClose }) => {
  const { users } = useCC();
  const [seenBy, setSeenBy] = useState(message?.seenBy || []);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!message?._id) return;

    const fetchLatestSeenBy = async () => {
      try {
        const res = await axios.get(BACKEND_URL + "/message/getMessageSeenBy", {
          params: { messageId: message._id },
        });
        setSeenBy(res.data.seenBy || []);
      } catch (error) {
        console.log("Error fetching seenBy:", error);
        setSeenBy(message?.seenBy || []);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestSeenBy();
  }, [message?._id]);

  if (!message || !group) return null;

  const groupMembers = group.members || [];

  const readByUsers = groupMembers
    .filter(
      (memberId) =>
        seenBy.includes(memberId) && memberId !== message.senderId
    )
    .map((memberId) => users.find((u) => u._id === memberId))
    .filter(Boolean);

  const notReadByUsers = groupMembers
    .filter(
      (memberId) =>
        !seenBy.includes(memberId) && memberId !== message.senderId
    )
    .map((memberId) => users.find((u) => u._id === memberId))
    .filter(Boolean);

  const messagePreview = message.isMedia
    ? "📷 Photo"
    : message.isAudio
    ? "🎤 Voice note"
    : message.message?.length > 40
    ? message.message.substring(0, 40) + "..."
    : message.message;

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm rounded-2xl p-0 gap-0 overflow-hidden bg-surface text-text-base border-border-color">
        <DialogHeader className="px-5 py-4 border-b border-border-color">
          <DialogTitle className="text-base font-bold">Message Info</DialogTitle>
        </DialogHeader>

        {/* Message Preview */}
        <div className="px-5 py-3 border-b border-border-color">
          <p className="text-xs text-text-muted mb-1">Message</p>
          <p className="text-sm font-medium text-text-base">{messagePreview}</p>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-9 w-full rounded-lg bg-surface-2" />
            <Skeleton className="h-9 w-full rounded-lg bg-surface-2" />
          </div>
        ) : (
          <ScrollArea className="max-h-96">
            {/* Read By */}
            <div className="px-5 pt-4 pb-2">
              <div className="flex items-center gap-x-2 mb-3">
                <IoCheckmarkDoneSharp className="text-primary text-lg" />
                <p className="text-xs font-bold uppercase text-primary tracking-wide">
                  Read by ({readByUsers.length})
                </p>
              </div>

              {readByUsers.length === 0 ? (
                <p className="text-sm text-text-muted pl-1 mb-2">
                  No one has read this yet
                </p>
              ) : (
                <div className="space-y-2">
                  {readByUsers.map((user) => (
                    <div key={user._id} className="flex items-center gap-x-3 py-1">
                      <Avatar
                        src={user.profileImage}
                        name={user.username}
                        className="w-9 h-9"
                        shapeClass="rounded-full"
                      />
                      <p className="text-sm font-medium">{user.username}</p>
                      <IoCheckmarkDoneSharp className="ml-auto text-primary text-base" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-1">
              <Separator className="bg-border-color" />
            </div>

            {/* Not Read Yet */}
            <div className="px-5 pt-3 pb-5">
              <div className="flex items-center gap-x-2 mb-3">
                <IoTimeOutline className="text-text-muted text-lg" />
                <p className="text-xs font-bold uppercase text-text-muted tracking-wide">
                  Not read yet ({notReadByUsers.length})
                </p>
              </div>

              {notReadByUsers.length === 0 ? (
                <p className="text-sm text-text-muted pl-1">
                  Everyone has read this!
                </p>
              ) : (
                <div className="space-y-2">
                  {notReadByUsers.map((user) => (
                    <div key={user._id} className="flex items-center gap-x-3 py-1">
                      <Avatar
                        src={user.profileImage}
                        name={user.username}
                        className="w-9 h-9"
                        shapeClass="rounded-full"
                      />
                      <p className="text-sm font-medium">{user.username}</p>
                      <IoCheckmarkDoneSharp className="ml-auto text-text-dim text-base" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};
