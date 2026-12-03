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
    <div className="flex gap-x-4 justify-center items-center bg-surface border-t border-border-color px-4 py-3 transition-all duration-500">
      {/* attachment */}
      <label className={`${isRecording && "hidden"} cursor-pointer`}>
        <ImAttachment size={20} className="text-text-muted" />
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
          <div className="flex gap-x-5 items-center px-2">
            <img
              src={URL.createObjectURL(attachment)}
              alt="preview"
              className="h-10"
            />
            <MdOutlineClose
              className="hover:cursor-pointer text-text-base animation"
              size={25}
              onClick={() => {
                setAttachment(null);
              }}
            />
            {isMediaLoding && (
              <p className="text-red-500">wait image is sending...</p>
            )}
          </div>
        ) : isRecording ? (
          <div className="flex gap-x-5 items-center">
            <span className="animate-pulse">🔴</span>
            <p className="text-text-base">{formatTime(recordingTime)}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-red-500 hover:text-red-600 cursor-pointer"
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
            className="rounded-full h-10 w-full px-6 pr-10 border-0 shadow-none bg-input-bg text-text-base focus-visible:ring-1 focus-visible:ring-primary"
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
                  className={`absolute right-2.5 top-2 rounded-full cursor-pointer ${
                    isEmoji ? "text-primary font-semibold" : "text-text-muted"
                  }`}
                />
              }
            >
              <BsEmojiSmile size={20} />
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
