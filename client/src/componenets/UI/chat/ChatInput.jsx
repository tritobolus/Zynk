import React, { useEffect, useRef } from "react";
import { ImAttachment } from "react-icons/im";
import { MdOutlineClose } from "react-icons/md";
import { BsEmojiSmile } from "react-icons/bs";
import { IoSend } from "react-icons/io5";
import { FaMicrophone } from "react-icons/fa";
import { useCC } from "../../../context/Context";
import { socket } from "../../../socket/socket";
import { Emoji } from "../Emoji_Picker/Emoji";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export const ChatInput = ({
  attachment,
  setAttachment,
  isRecording,
  setIsRecording,
  recordingTime,
  formatTime,
  stopRecording,
  startRecording,
  isMediaLoding,
  message,
  setMessage,
  isEmoji,
  setIsEmoji,
  audioBlob,
  sendMessage,
}) => {
  const { currentRightWindow, currentRightWindowType, userId, loginUser } = useCC();
  const lastEmitRef = useRef(false);

  useEffect(() => {
    if (!userId || !currentRightWindow) return;

    const isCurrentlyTyping = message.trim().length > 0;

    if (isCurrentlyTyping !== lastEmitRef.current) {
      socket.emit("typing", {
        senderId: userId,
        senderName: loginUser?.username,
        chatType: currentRightWindowType,
        targetId: currentRightWindow,
        isTyping: isCurrentlyTyping,
      });
      lastEmitRef.current = isCurrentlyTyping;
    }

    let timeout;
    if (isCurrentlyTyping) {
      timeout = setTimeout(() => {
        socket.emit("typing", {
          senderId: userId,
          senderName: loginUser?.username,
          chatType: currentRightWindowType,
          targetId: currentRightWindow,
          isTyping: false,
        });
        lastEmitRef.current = false;
      }, 2500);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [message, currentRightWindow, currentRightWindowType, userId, loginUser]);

  useEffect(() => {
    return () => {
      if (userId && currentRightWindow) {
        socket.emit("typing", {
          senderId: userId,
          senderName: loginUser?.username,
          chatType: currentRightWindowType,
          targetId: currentRightWindow,
          isTyping: false,
        });
        lastEmitRef.current = false;
      }
    };
  }, [currentRightWindow, currentRightWindowType, userId, loginUser]);

  return (
    <div className="flex gap-x-2.5 justify-center items-center bg-surface border-t border-border-color px-3.5 py-2.5 transition-all duration-300">
      {/* attachment */}
      <label
        className={`${
          isRecording && "hidden"
        } h-9 w-9 rounded-full flex items-center justify-center hover:bg-surface-2 text-text-muted hover:text-primary cursor-pointer transition-colors shrink-0`}
        title="Attach image"
      >
        <ImAttachment size={18} />
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => setAttachment(e.target.files[0])}
        />
      </label>

      {/* input */}
      <div className="relative w-full">
        {attachment ? (
          <div className="flex gap-x-3 items-center px-3 py-1 bg-input-bg rounded-full">
            <img
              src={URL.createObjectURL(attachment)}
              alt="preview"
              className="h-8 w-8 rounded-md object-cover"
            />
            <MdOutlineClose
              className="hover:cursor-pointer text-text-base animation"
              size={20}
              onClick={() => {
                setAttachment(null);
              }}
            />
            {isMediaLoding && (
              <p className="text-xs text-primary font-medium">Uploading image...</p>
            )}
          </div>
        ) : isRecording ? (
          <div className="flex gap-x-4 items-center px-3 h-10 bg-input-bg rounded-full">
            <span className="animate-pulse">🔴</span>
            <p className="text-sm font-medium text-text-base">{formatTime(recordingTime)}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-red-500 hover:text-red-600 cursor-pointer ml-auto"
              onClick={() => stopRecording(true)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Input
            type="text"
            value={message}
            placeholder="Type a message..."
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (message.trim().length > 0 || attachment) {
                  sendMessage();
                  setMessage("");
                  setIsEmoji(false);
                }
              }
            }}
            className="rounded-full h-10 w-full px-4 pr-10 border border-border-color shadow-none bg-surface text-sm text-text-base placeholder:text-text-dim focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary-subtle"
          />
        )}

        {!attachment && !isRecording && (
          <Popover open={isEmoji} onOpenChange={setIsEmoji}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-full cursor-pointer ${
                    isEmoji ? "text-primary font-semibold" : "text-text-muted"
                  }`}
                />
              }
            >
              <BsEmojiSmile size={19} />
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="end"
              sideOffset={12}
              className="w-auto p-0 border-0 shadow-xl bg-transparent ring-0"
            >
              <Emoji setMessage={setMessage} />
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Send / Mic button */}
      {message.trim().length < 1 && !attachment && !audioBlob ? (
        <Button
          type="button"
          size="icon"
          onClick={() => {
            if (isRecording) {
              stopRecording(false);
            } else {
              setIsRecording(true);
              startRecording();
            }
          }}
          className="h-10 w-10 rounded-full bg-primary hover:bg-primary-hover text-white shrink-0 cursor-pointer"
        >
          {isRecording ? (
            <IoSend size={17} className="text-white" />
          ) : (
            <FaMicrophone size={17} className="text-white" />
          )}
        </Button>
      ) : (
        <Button
          type="button"
          size="icon"
          disabled={message.trim().length < 1 && !attachment}
          onClick={() => {
            sendMessage();
            setMessage("");
            setIsEmoji(false);
          }}
          className="h-10 w-10 rounded-full bg-primary hover:bg-primary-hover text-white shrink-0 cursor-pointer"
        >
          <IoSend size={17} className="text-white" />
        </Button>
      )}
    </div>
  );
};
