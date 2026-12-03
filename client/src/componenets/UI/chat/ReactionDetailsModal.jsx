import React from "react";
import { IoTrashOutline } from "react-icons/io5";
import { Avatar } from "../Avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export const ReactionDetailsModal = ({
  message,
  users,
  userId,
  onReactToMessage,
  onClose,
}) => {
  if (!message || !message.reactions || message.reactions.length === 0) return null;

  const messageDate = new Date(message.createdAt);
  const formattedTime = messageDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const formattedDate = messageDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm rounded-2xl p-0 gap-0 overflow-hidden bg-surface text-text-base border-border-color">
        <DialogHeader className="px-5 py-4 border-b border-border-color">
          <DialogTitle className="text-base font-bold">Reactions</DialogTitle>
        </DialogHeader>

        {/* Message Preview */}
        <div className="px-5 py-3 bg-primary-light/30 border-b border-border-color flex flex-col gap-y-1">
          <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
            Message Details
          </p>
          <div className="flex flex-col gap-y-1 bg-sidebar-hover/60 p-3 rounded-xl border border-border-color/40">
            {message.isMedia ? (
              <img
                src={message.message}
                alt="Media"
                className="max-h-24 w-auto object-contain rounded-lg self-start border border-border-color"
              />
            ) : message.isAudio ? (
              <p className="text-sm italic text-text-base flex items-center gap-x-2">
                🎤 Voice message
              </p>
            ) : (
              <p className="text-sm text-text-base break-words whitespace-pre-wrap leading-relaxed">
                {message.message}
              </p>
            )}
            <div className="flex items-center gap-x-1 text-[10px] text-text-muted mt-1.5">
              <span>{formattedDate}</span>
              <span className="opacity-60">•</span>
              <span>{formattedTime}</span>
            </div>
          </div>
        </div>

        {/* Reactions List */}
        <ScrollArea className="max-h-96 p-4">
          <div className="space-y-2">
            {message.reactions.map((reaction, index) => {
              const reactant = users?.find((u) => u._id === reaction.senderId);
              const isMe = reaction.senderId === userId;

              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-sidebar-hover transition"
                >
                  <div className="flex items-center gap-x-3">
                    <Avatar
                      src={reactant?.profileImage}
                      name={reactant?.username || "User"}
                      className="w-9 h-9"
                      shapeClass="rounded-full"
                    />
                    <div>
                      <p className="text-sm font-semibold">
                        {reactant?.username || "Unknown User"}
                        {isMe && (
                          <span className="text-xs text-text-muted font-normal ml-1">
                            (You)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-x-3">
                    <span className="text-xl select-none">{reaction.emoji}</span>
                    {isMe && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => {
                          onReactToMessage && onReactToMessage(message._id, reaction.emoji);
                          onClose();
                        }}
                        title="Remove Reaction"
                        className="rounded-full hover:bg-red-500/10 text-red-500 hover:text-red-600 cursor-pointer"
                      >
                        <IoTrashOutline size={16} />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
