import React from "react";
import { IoMdClose } from "react-icons/io";
import { useCC } from "../../context/Context";
import { MdEmail, MdBlock } from "react-icons/md";
import { CgUnblock } from "react-icons/cg";
import axios from "axios";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Profile = ({ setShowProfile, user }) => {
  const { onlineUsers, loginUser, avatarShapeClass } = useCC();

  const blockUser = async (blockId) => {
    try {
      await axios.post(BACKEND_URL + "/user/blockUser", {
        blockById: loginUser?._id,
        blockId: blockId,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const unBlockUser = async (blockId) => {
    try {
      await axios.post(BACKEND_URL + "/user/unblockUser", {
        unBlockById: loginUser?._id,
        unBlockId: blockId,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const isOnline = onlineUsers.includes(user._id);

  return (
    <div className="flex flex-col text-text-base bg-sidebar h-dvh w-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border-subtle bg-surface flex justify-between items-center shrink-0">
        <p className="font-bold text-base text-text-base">User Info</p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShowProfile(false)}
          className="h-8 w-8 rounded-full bg-primary-light hover:bg-primary-subtle text-primary cursor-pointer"
          title="Close"
        >
          <IoMdClose size={18} />
        </Button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar p-4 flex flex-col gap-5">
        {/* Identity */}
        <div className="flex flex-col items-center gap-y-2.5 pt-2">
          <Avatar
            src={user.profileImage}
            name={user.username}
            shapeClass={avatarShapeClass}
            borderClass="border-[3px] border-primary-subtle"
            className="h-24 w-24"
            textClass="text-3xl font-bold"
            showStatus
            isOnline={isOnline}
            statusClassName="h-4 w-4 border-2 border-sidebar"
          />
          <div className="flex flex-col items-center gap-1">
            <p className="text-xl font-bold text-text-base">{user.username}</p>
            <Badge
              className={`border-0 text-[11px] font-medium px-2.5 py-0 h-5 rounded-full ${
                isOnline
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {isOnline ? "Online" : "Offline"}
            </Badge>
          </div>
        </div>

        {/* Bio */}
        <div>
          <p className="text-[11px] font-semibold text-primary uppercase tracking-wider px-1 mb-1.5">
            Bio
          </p>
          <Card className="rounded-2xl bg-surface ring-1 ring-border-color px-4 py-3 shadow-xs">
            <p className="text-sm text-text-base leading-relaxed">{user.bio}</p>
          </Card>
        </div>

        {/* Contact */}
        <div>
          <p className="text-[11px] font-semibold text-primary uppercase tracking-wider px-1 mb-1.5">
            Contact
          </p>
          <Card className="rounded-2xl bg-surface ring-1 ring-border-color px-4 py-3 shadow-xs flex-row items-center gap-3">
            <MdEmail size={18} className="text-primary shrink-0" />
            <p className="text-sm text-text-base truncate">{user.email}</p>
          </Card>
        </div>

        {/* Block / Unblock */}
        <div>
          {loginUser?.blocked?.includes(user._id) ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => unBlockUser(user._id)}
              className="w-full h-10 rounded-full bg-surface ring-1 ring-border-color hover:bg-surface-hover text-text-base font-semibold gap-2 cursor-pointer"
            >
              <CgUnblock size={18} />
              <span>Unblock User</span>
            </Button>
          ) : loginUser?.blockedBy?.includes(user._id) ? (
            <Card className="rounded-2xl bg-surface ring-1 ring-border-color px-4 py-3 shadow-xs flex-row items-center justify-center gap-2 text-text-muted text-sm">
              <MdBlock size={17} />
              <span>{user.username} blocked you</span>
            </Card>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={() => blockUser(user._id)}
              className="w-full h-10 rounded-full bg-red-500/10 hover:bg-red-500/15 text-red-600 font-semibold gap-2 cursor-pointer"
            >
              <MdBlock size={18} />
              <span>Block User</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
