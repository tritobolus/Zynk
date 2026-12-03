import React, { useState } from "react";
import {
  IoSearchOutline,
  IoCloseOutline,
  IoEllipsisVertical,
  IoLogOutOutline,
  IoArrowBack,
} from "react-icons/io5";
import { MdBlock } from "react-icons/md";
import { CgUnblock } from "react-icons/cg";
import { useCC } from "../../../context/Context";
import axios from "axios";
import { BACKEND_URL } from "../../../constants";
import { Avatar } from "../Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const ChatHeader = ({
  user,
  currentRightWindowType,
  onlineUsers,
  users,
  loginUser,
  showProfile,
  setShowProfile,
  isSearchOpen,
  setIsSearchOpen,
  searchMessageQuery,
  setSearchMessageQuery,
  onBack,
}) => {
  const {
    setLoginUser,
    setGroups,
    setCurrentRightWindow,
    setCurrentRightWindowType,
    userId,
    typingUsers,
    avatarShapeClass,
  } = useCC();
  const [leavingGroup, setLeavingGroup] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  const blockUser = async (blockId) => {
    try {
      await axios.post(BACKEND_URL + "/user/blockUser", {
        blockById: loginUser?._id,
        blockId: blockId,
      });
      setLoginUser((prev) => ({
        ...prev,
        blocked: [...(prev.blocked || []), blockId],
      }));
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
      setLoginUser((prev) => ({
        ...prev,
        blocked: (prev.blocked || []).filter((id) => id !== blockId),
      }));
    } catch (error) {
      console.log(error);
    }
  };

  const isBlocked = loginUser?.blocked?.includes(user?._id);
  const blockedByThem = loginUser?.blockedBy?.includes(user?._id);

  const leaveGroup = async () => {
    if (leavingGroup) return;
    try {
      setLeavingGroup(true);
      await axios.patch(BACKEND_URL + "/group/removeMemeber", {
        removeMemberId: userId,
        groupId: user._id,
      });
      setGroups((prev) => prev.filter((g) => g._id !== user._id));
      setCurrentRightWindow(null);
      setCurrentRightWindowType(null);
    } catch (error) {
      console.log(error);
    } finally {
      setLeavingGroup(false);
      setConfirmLeaveOpen(false);
    }
  };

  const isTyping =
    currentRightWindowType === "private" && typingUsers[user?._id]?.isTyping;
  const groupTyping =
    currentRightWindowType === "group" && (typingUsers[user?._id] || {});
  const typingNames = Object.values(groupTyping)
    .filter((u) => u.isTyping)
    .map((u) => u.username);
  const isGroupTyping = typingNames.length > 0;

  return (
    <>
      <div className="flex justify-between items-center bg-surface border-border-color border-b-2 shadow-xl p-2 gap-x-2 transition-all duration-500">
        {/* Mobile Full-Width Search Mode */}
        {isSearchOpen && (
          <div className="flex md:hidden items-center gap-x-2 flex-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                setSearchMessageQuery("");
                setIsSearchOpen(false);
              }}
              className="rounded-full hover:bg-sidebar-hover text-text-base shrink-0 cursor-pointer"
              title="Close search"
            >
              <IoArrowBack size={20} />
            </Button>
            <Input
              type="text"
              autoFocus
              placeholder="Search messages..."
              value={searchMessageQuery}
              onChange={(e) => setSearchMessageQuery(e.target.value)}
              className="w-full h-9 px-3 rounded-full text-sm bg-input-bg text-text-base placeholder:text-text-dim border-border-color focus-visible:border-primary focus-visible:ring-primary-subtle"
            />
            {searchMessageQuery && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setSearchMessageQuery("")}
                className="rounded-full hover:bg-sidebar-hover text-text-muted shrink-0 cursor-pointer"
              >
                <IoCloseOutline size={18} />
              </Button>
            )}
          </div>
        )}

        {/* Left: Back (mobile) + Avatar + Name + Status */}
        <div
          className={`flex items-center gap-x-1.5 min-w-0 flex-1 ${
            isSearchOpen ? "hidden md:flex" : "flex"
          }`}
        >
          {onBack && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="md:hidden rounded-full hover:bg-sidebar-hover text-text-base shrink-0 cursor-pointer"
              title="Back to chats"
            >
              <IoArrowBack size={20} />
            </Button>
          )}

          <div
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-x-2 hover:cursor-pointer min-w-0 flex-1"
          >
            <Avatar
              src={user?.profileImage}
              name={
                currentRightWindowType === "private"
                  ? user?.username
                  : user?.groupName
              }
              shapeClass={avatarShapeClass}
              className="h-11 w-11 md:h-12 md:w-12 text-base hover:scale-105 transition shrink-0"
            />
            <div className="flex flex-col leading-tight min-w-0">
              <p className="text-text-base font-bold truncate transition-all duration-500">
                {currentRightWindowType === "private"
                  ? user?.username
                  : user?.groupName}
              </p>
              {currentRightWindowType === "private" ? (
                <div className="text-xs md:text-sm">
                  {isTyping ? (
                    <p className="text-emerald-500 font-medium italic">typing...</p>
                  ) : onlineUsers?.includes(user?._id) ? (
                    <p className="text-green-500">Online</p>
                  ) : (
                    <p className="text-text-muted">Offline</p>
                  )}
                </div>
              ) : (
                <div className="text-xs md:text-sm min-w-0">
                  {isGroupTyping ? (
                    <p className="text-emerald-500 font-medium italic truncate">
                      {typingNames.join(", ")}{" "}
                      {typingNames.length === 1 ? "is" : "are"} typing...
                    </p>
                  ) : (
                    <p className="text-xs md:text-sm text-text-muted truncate">
                      {user?.members
                        ?.map((memberId) => users?.find((u) => u._id === memberId)?.username)
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Search + 3-dot menu */}
        <div
          className={`items-center gap-x-1 pr-1 shrink-0 ${
            isSearchOpen ? "hidden md:flex" : "flex"
          }`}
        >
          <div
            className={`hidden md:flex items-center transition-all duration-300 ${
              isSearchOpen ? "w-48 opacity-100" : "w-0 opacity-0 overflow-hidden"
            }`}
          >
            <Input
              type="text"
              placeholder="Search messages..."
              value={searchMessageQuery}
              onChange={(e) => setSearchMessageQuery(e.target.value)}
              className="w-full h-8 px-3 rounded-full text-sm bg-input-bg text-text-base placeholder:text-text-dim border-border-color focus-visible:border-primary focus-visible:ring-primary-subtle"
            />
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              if (isSearchOpen) setSearchMessageQuery("");
              setIsSearchOpen(!isSearchOpen);
            }}
            className="rounded-full hover:bg-sidebar-hover text-text-base cursor-pointer"
            title="Search messages"
          >
            {isSearchOpen ? (
              <IoCloseOutline size={20} />
            ) : (
              <IoSearchOutline size={20} />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full hover:bg-sidebar-hover text-text-base cursor-pointer"
                  title="More options"
                />
              }
            >
              <IoEllipsisVertical size={20} />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-48 rounded-xl shadow-xl border bg-surface border-border-color text-text-base"
            >
              {currentRightWindowType === "private" &&
                (blockedByThem ? (
                  <div className="px-3 py-2 text-text-dim text-xs">
                    {user?.username} blocked you
                  </div>
                ) : isBlocked ? (
                  <DropdownMenuItem
                    onClick={() => unBlockUser(user._id)}
                    className="gap-x-2 cursor-pointer"
                  >
                    <CgUnblock size={16} className="text-text-muted" />
                    <span>Unblock User</span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => blockUser(user._id)}
                    className="gap-x-2 cursor-pointer text-red-500 focus:text-red-500"
                  >
                    <MdBlock size={16} />
                    <span>Block User</span>
                  </DropdownMenuItem>
                ))}

              {currentRightWindowType === "group" && (
                <DropdownMenuItem
                  variant="destructive"
                  disabled={leavingGroup}
                  onClick={() => setConfirmLeaveOpen(true)}
                  className="gap-x-2 cursor-pointer text-red-500 focus:text-red-500"
                >
                  <IoLogOutOutline size={16} />
                  <span>{leavingGroup ? "Leaving..." : "Leave Group"}</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AlertDialog open={confirmLeaveOpen} onOpenChange={setConfirmLeaveOpen}>
        <AlertDialogContent className="bg-surface text-text-base border-border-color rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Leave group?</AlertDialogTitle>
            <AlertDialogDescription className="text-text-muted">
              Are you sure you want to leave "{user?.groupName}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={leaveGroup}
              disabled={leavingGroup}
              className="bg-red-500 hover:bg-red-600 text-white cursor-pointer"
            >
              {leavingGroup ? "Leaving..." : "Leave Group"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
