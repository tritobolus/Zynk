import React from "react";
import { IoMdClose } from "react-icons/io";
import { useCC } from "../../context/Context";
import { MdEmail, MdBlock } from "react-icons/md";
import { CgUnblock } from "react-icons/cg";
import axios from "axios";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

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

  return (
    <div className="flex flex-col gap-y-6 text-text-base bg-sidebar h-dvh w-full md:shadow-2xl p-4 py-6 overflow-y-auto hide-scrollbar transition-all duration-500">
      <div className="flex justify-between items-center">
        <p className="font-bold text-lg">User Info</p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setShowProfile(false)}
          className="cursor-pointer rounded-full"
        >
          <IoMdClose size={20} />
        </Button>
      </div>

      <div className="flex flex-col items-center gap-y-2">
        <div className="relative flex flex-col leading-tight">
          <Avatar
            src={user.profileImage}
            name={user.username}
            shapeClass={avatarShapeClass}
            className="h-40 w-40"
            textClass="text-5xl font-bold"
          />
          <div className="absolute top-29 right-2 flex items-center gap-2">
            <span
              className={`h-6 w-6 rounded-full ${
                onlineUsers.includes(user._id)
                  ? "bg-green-500 border-3 border-sidebar"
                  : "bg-text-dim border-3 border-sidebar"
              }`}
            ></span>
          </div>
        </div>
        <p className="text-2xl font-semibold">{user.username}</p>
      </div>

      <Separator className="bg-border-color" />

      {/* BIO */}
      <div className="flex flex-col gap-y-1">
        <p className="text-primary text-md font-semibold">Bio</p>
        <p>{user.bio}</p>
      </div>

      {/* contacts */}
      <div>
        <div className="flex gap-x-3 items-center">
          <MdEmail size={20} className="text-primary" />
          <p>{user.email}</p>
        </div>
      </div>

      <Separator className="bg-border-color" />

      {/* block/unblock */}
      <div className="flex flex-col gap-y-1">
        {loginUser?.blocked?.includes(user._id) ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => unBlockUser(user._id)}
            className="justify-start gap-x-3 text-text-muted hover:bg-sidebar-hover cursor-pointer"
          >
            <CgUnblock size={20} />
            <span>Unblock User</span>
          </Button>
        ) : loginUser?.blockedBy?.includes(user._id) ? (
          <div className="flex gap-x-3 p-2 items-center text-text-muted text-sm">
            <MdBlock size={20} />
            <span>{user.username} blocked you</span>
          </div>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => blockUser(user._id)}
            className="justify-start gap-x-3 text-red-500 hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
          >
            <MdBlock size={20} />
            <span>Block User</span>
          </Button>
        )}
      </div>
    </div>
  );
};
