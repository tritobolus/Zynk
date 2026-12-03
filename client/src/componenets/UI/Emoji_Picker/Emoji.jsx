import React from "react";
import EmojiPicker, {Theme} from "emoji-picker-react";

export const Emoji = ({ setMessage }) => {
  return (
    <>
      <div className="mw-5">
        <EmojiPicker
          theme={Theme.LIGHT}
          onEmojiClick={(emojiData) =>
            setMessage((prev) => prev + emojiData.emoji)
          }
        />
      </div>
    </>
  );
};
