import React, { useState } from "react";
import {
  IoCheckmarkDoneSharp,
  IoArrowRedoOutline,
  IoArrowRedo,
  IoInformationCircleOutline,
  IoEllipsisVertical,
  IoHappyOutline,
} from "react-icons/io5";
import { VoicePlayer } from "./VoicePlayer";
import { ImageModal } from "./ImageModal";
import { MessageInfoModal } from "./MessageInfoModal";
import { ReactionDetailsModal } from "./ReactionDetailsModal";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const linkifyText = (text, isMyMessage = false) => {
  if (!text) return "";
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.split(urlRegex).map((part, index) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={`underline break-all font-medium ${
            isMyMessage
              ? "text-white hover:text-white/80"
              : "text-primary hover:text-primary-dark"
          }`}
        >
          {part}
        </a>
      );
    }
    return part;
  });
};

const isOnlyEmojis = (str) => {
  if (!str) return false;
  const cleanStr = str.replace(/\s+/g, "");
  if (!cleanStr) return false;

  const hasNormalText = /[a-zA-Z0-9\p{L}]/u.test(cleanStr);
  if (hasNormalText) return false;

  const emojiRegex =
    /^(\p{Emoji_Presentation}|\p{Emoji_Modifier_Base}|\p{Emoji_Component}|\p{Extended_Pictographic})+$/u;
  return emojiRegex.test(cleanStr);
};

const getEmojiCount = (str) => {
  if (!str) return 0;
  const cleanStr = str.replace(/\s+/g, "");
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(cleanStr)).length;
  }
  return Array.from(cleanStr).length;
};

const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export const MessageItem = ({
  message,
  index,
  messages,
  userId,
  users,
  currentRightWindowType,
  onForwardMessage,
  group,
  onReactToMessage,
}) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showReactionModal, setShowReactionModal] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  const prevMessage = messages[index - 1];
  const isMyMessage = message.senderId === userId;

  const isPrevSameSender = prevMessage?.senderId === message.senderId;
  const isNextSameSender = messages[index + 1]?.senderId === message.senderId;

  let bubbleShape = "";
  if (!isPrevSameSender && !isNextSameSender) {
    bubbleShape = "rounded-2xl mt-2";
  } else if (!isPrevSameSender && isNextSameSender) {
    bubbleShape = isMyMessage
      ? "rounded-2xl rounded-br-md mt-2"
      : "rounded-2xl rounded-bl-md mt-2";
  } else if (isPrevSameSender && isNextSameSender) {
    bubbleShape = isMyMessage
      ? "rounded-l-2xl rounded-r-md"
      : "rounded-r-2xl rounded-l-md";
  } else if (isPrevSameSender && !isNextSameSender) {
    bubbleShape = isMyMessage
      ? "rounded-2xl rounded-tr-md"
      : "rounded-2xl rounded-tl-md";
  }

  const senderUser = users?.find((u) => u._id == message.senderId);

  const isGroupAllSeen = (() => {
    if (
      currentRightWindowType !== "group" ||
      !isMyMessage ||
      !group?.members
    )
      return false;
    const otherMembers = group.members.filter((id) => id !== userId);
    return otherMembers.every((id) => message.seenBy?.includes(id));
  })();

  const emojiOnlyCheck =
    !message.isMedia && !message.isAudio && isOnlyEmojis(message.message);
  const emojiCount = emojiOnlyCheck ? getEmojiCount(message.message) : 0;
  const isEmojiOnly = emojiOnlyCheck && emojiCount <= 3;

  let emojiSizeClass = "";
  if (isEmojiOnly) {
    if (emojiCount === 1) emojiSizeClass = "text-5xl py-1 px-2";
    else if (emojiCount === 2) emojiSizeClass = "text-4xl py-1 px-2";
    else if (emojiCount === 3) emojiSizeClass = "text-3xl py-1 px-2";
  }

  const hasReactions = message.reactions && message.reactions.length > 0;
  const uniqueEmojis = hasReactions
    ? Array.from(new Set(message.reactions.map((r) => r.emoji)))
    : [];

  const reactionPopover = (sideAlign) => (
    <Popover open={showReactions} onOpenChange={setShowReactions}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            title="React"
            className="opacity-0 group-hover:opacity-100 data-popup-open:opacity-100 transition-opacity rounded-full hover:bg-sidebar-hover text-text-muted hover:text-text-base cursor-pointer"
          />
        }
      >
        <IoHappyOutline size={15} />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align={sideAlign}
        sideOffset={8}
        className="w-auto bg-surface border border-border-color shadow-lg rounded-full py-1 px-2.5 flex flex-row gap-x-1.5"
      >
        {REACTION_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              onReactToMessage && onReactToMessage(message._id, emoji);
              setShowReactions(false);
            }}
            className="text-base hover:scale-130 transition active:scale-95 duration-100 cursor-pointer"
          >
            {emoji}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );

  return (
    <>
      <div
        className={`group flex items-center gap-x-1 ${
          isMyMessage ? "justify-end" : "justify-start"
        } ${hasReactions ? "mb-3.5" : ""}`}
      >
        {/* Incoming message: forward button on the LEFT of bubble */}
        {!isMyMessage && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onForwardMessage && onForwardMessage(message)}
            title="Forward"
            className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full hover:bg-sidebar-hover text-text-muted hover:text-text-base cursor-pointer"
          >
            <IoArrowRedoOutline size={15} />
          </Button>
        )}

        {/* Outgoing message: reaction emoji picker on the LEFT of bubble */}
        {isMyMessage && reactionPopover("start")}

        {/* Message Bubble */}
        <div
          className={
            isEmojiOnly
              ? `relative max-w-xs flex flex-col ${
                  isMyMessage ? "items-end" : "items-start"
                } ${prevMessage?.senderId !== message.senderId ? "mt-2" : ""}`
              : `relative shadow-xs text-sm max-w-[78%] sm:max-w-sm ${
                  message.isMedia
                    ? isMyMessage
                      ? "p-1.5 bg-bubble-out"
                      : "p-1.5 bg-surface border border-border-color"
                    : isMyMessage
                    ? "bg-bubble-out text-bubble-out-text px-3.5 py-2"
                    : "bg-bubble-in text-bubble-in-text border border-bubble-in-border px-3.5 py-2"
                } ${bubbleShape} ${
                  prevMessage?.senderId !== message.senderId ? "mt-2" : ""
                }`
          }
        >
          {/* Forwarded label */}
          {message.isForwarded && (
            <div
              className={`flex items-center gap-x-1 text-[11px] italic font-medium mb-1 ${
                isMyMessage ? "text-white/80" : "text-text-muted"
              }`}
            >
              <IoArrowRedo className="text-xs" />
              <span>Forwarded</span>
            </div>
          )}

          {/* Group sender name */}
          {message.senderId !== userId &&
            prevMessage?.senderId !== message.senderId &&
            currentRightWindowType === "group" && (
              <p className="font-semibold text-primary mb-1 text-xs">
                {senderUser?.username}
              </p>
            )}

          {/* Content */}
          {isEmojiOnly ? (
            <>
              <div className={`select-none leading-none ${emojiSizeClass}`}>
                {message.message}
              </div>
              <div
                className={`mt-1 px-2.5 py-0.5 rounded-full text-[10px] flex items-center gap-x-1 shadow-xs ${
                  isMyMessage
                    ? "bg-bubble-out text-bubble-out-text"
                    : "bg-bubble-in text-bubble-in-text border border-bubble-in-border"
                }`}
              >
                <span>
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {isMyMessage && (
                  <IoCheckmarkDoneSharp
                    className={`text-xs ${
                      currentRightWindowType === "group"
                        ? isGroupAllSeen
                          ? "text-sky-200"
                          : "text-white/60"
                        : message.isSeen
                        ? "text-sky-200"
                        : "text-white/60"
                    }`}
                  />
                )}
              </div>
            </>
          ) : message.isMedia ? (
            <div
              onClick={() => setSelectedImage(message.message)}
              className="relative overflow-hidden rounded-xl cursor-pointer group/img max-w-65 sm:max-w-xs"
            >
              <img
                src={message.message}
                alt="attachment"
                className="w-full max-h-64 object-cover rounded-xl transition duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/10 transition" />
              <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-x-1 shadow-sm">
                <span>
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                {isMyMessage && (
                  <IoCheckmarkDoneSharp
                    className={`text-xs ${
                      currentRightWindowType === "group"
                        ? isGroupAllSeen
                          ? "text-sky-300"
                          : "text-gray-300"
                        : message.isSeen
                        ? "text-sky-300"
                        : "text-gray-300"
                    }`}
                  />
                )}
              </div>
            </div>
          ) : message.isAudio ? (
            <VoicePlayer audioUrl={message.message} isMyMessage={isMyMessage} />
          ) : (
            <p className="wrap-break-word leading-relaxed">
              {linkifyText(message.message, isMyMessage)}
            </p>
          )}

          {/* Timestamp + ticks (non-media) */}
          {!message.isMedia && !isEmojiOnly && (
            <div className="mt-1 flex items-center justify-end gap-x-1">
              <p
                className={`text-[10px] leading-none ${
                  isMyMessage ? "text-white/80" : "text-text-dim"
                }`}
              >
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              {isMyMessage && (
                <IoCheckmarkDoneSharp
                  className={`text-xs ${
                    currentRightWindowType === "group"
                      ? isGroupAllSeen
                        ? "text-sky-200"
                        : "text-white/60"
                      : message.isSeen
                      ? "text-sky-200"
                      : "text-white/60"
                  }`}
                />
              )}
            </div>
          )}

          {/* Reactions Pill overlay */}
          {hasReactions && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (currentRightWindowType === "group") {
                  setShowReactionModal(true);
                } else {
                  const myReaction = message.reactions.find(
                    (r) => r.senderId === userId
                  );
                  if (myReaction) {
                    onReactToMessage &&
                      onReactToMessage(message._id, myReaction.emoji);
                  }
                }
              }}
              title={message.reactions
                .map((r) => {
                  const reactant = users.find((u) => u._id === r.senderId);
                  return `${reactant?.username || "Someone"} reacted ${r.emoji}`;
                })
                .join("\n")}
              className={`absolute -bottom-3.5 flex items-center gap-x-0.5 text-base select-none hover:scale-115 transition cursor-pointer z-20 drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)] ${
                isMyMessage ? "left-2" : "right-2"
              }`}
            >
              <span className="flex items-center">
                {uniqueEmojis.slice(0, 3).join("")}
              </span>
              {message.reactions.length > 1 && (
                <span className="text-[10px] font-bold text-text-base opacity-90 pl-0.5">
                  {message.reactions.length}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Incoming message: reaction emoji picker on the RIGHT of bubble */}
        {!isMyMessage && reactionPopover("end")}

        {/* Outgoing message: option button on the RIGHT of bubble */}
        {isMyMessage && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  title="Options"
                  className="opacity-0 group-hover:opacity-100 data-popup-open:opacity-100 transition-opacity rounded-full hover:bg-sidebar-hover text-text-muted hover:text-text-base cursor-pointer"
                />
              }
            >
              <IoEllipsisVertical size={17} />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              side="top"
              className="w-44 rounded-xl bg-surface border-border-color text-text-base shadow-lg"
            >
              <DropdownMenuItem
                onClick={() => onForwardMessage && onForwardMessage(message)}
                className="gap-x-2 cursor-pointer"
              >
                <IoArrowRedoOutline size={16} className="text-text-muted" />
                <span>Forward</span>
              </DropdownMenuItem>

              {currentRightWindowType === "group" && (
                <DropdownMenuItem
                  onClick={() => setShowInfoModal(true)}
                  className="gap-x-2 cursor-pointer"
                >
                  <IoInformationCircleOutline size={16} className="text-text-muted" />
                  <span>Message Info</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Image Lightbox */}
      {selectedImage && (
        <ImageModal
          imageUrl={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}

      {/* Message Info Modal */}
      {showInfoModal && (
        <MessageInfoModal
          message={message}
          group={group}
          onClose={() => setShowInfoModal(false)}
        />
      )}

      {/* Reaction Details Modal */}
      {showReactionModal && (
        <ReactionDetailsModal
          message={message}
          users={users}
          userId={userId}
          onReactToMessage={onReactToMessage}
          onClose={() => setShowReactionModal(false)}
        />
      )}
    </>
  );
};
