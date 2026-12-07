import React, { useState } from "react";
import { useCC } from "../context/Context";
import axios from "axios";
import { toast } from "sonner";
import { BACKEND_URL } from "../constants";

import { SlOptionsVertical } from "react-icons/sl";
import { IoMdSearch, IoMdSettings } from "react-icons/io";
import { IoIosArrowDown, IoIosArrowUp, IoIosLogOut } from "react-icons/io";
import { MdGroupAdd } from "react-icons/md";

import { MyProfile } from "./UI/MyProfile";
import { NewGroup } from "./UI/NewGroup";
import { Chats } from "./UI/Chats";
import { Settings } from "./UI/Settings";
import { Avatar } from "./UI/Avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const LeftSide = () => {
  const {
    handleNewGroup,
    handleSettings,
    newGroup,
    setNewGroup,
    settings,
    setSettings,
    myProfileOpen,
    setMyProfileOpen,
    loginUser,
    setQuery,
  } = useCC();

  const [activeTab] = useState("chats");

  const handleToggleProfile = () => {
    if (settings || newGroup) {
      setSettings(false);
      setNewGroup(false);
      setMyProfileOpen(true);
      return;
    }

    if (
      myProfileOpen &&
      window.innerWidth < 768 &&
      window.history.state?.zynkView === "overlay"
    ) {
      window.history.back();
    } else {
      setMyProfileOpen(!myProfileOpen);
    }
  };

  const logout = async () => {
    try {
      await axios.delete(BACKEND_URL + `/authentication/signout`, {
        withCredentials: true,
      });
      window.location.reload();
    } catch (error) {
      toast.error("Logout failed");
      console.log(error);
    }
  };

  return (
    <div className="relative flex flex-col h-dvh bg-sidebar text-text-base animation border-r border-border-color">
      {/* Header */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="flex justify-between items-center gap-x-2.5">
          <div className="flex gap-x-2.5 items-center flex-1 min-w-0">
            <button
              type="button"
              onClick={handleToggleProfile}
              className="relative z-20 flex items-center gap-1.5 bg-surface border border-border-color rounded-full p-1 pr-2.5 shadow-xs hover:bg-surface-hover cursor-pointer transition-colors shrink-0"
              title="My Profile"
            >
              <Avatar
                src={loginUser?.profileImage}
                name={loginUser?.username}
                className="h-7 w-7 text-xs shrink-0"
                shapeClass="rounded-full"
                borderClass="border border-primary-subtle"
              />
              {myProfileOpen ? (
                <IoIosArrowUp size={13} className="text-text-muted" />
              ) : (
                <IoIosArrowDown size={13} className="text-text-muted" />
              )}
            </button>

            {/* Search chat */}
            <div className="relative flex-1 min-w-0">
              <Input
                type="text"
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search chats..."
                className="pl-9 pr-4 h-9 w-full rounded-full text-sm shadow-xs"
              />
              <IoMdSearch
                size={17}
                className="absolute text-text-muted top-2.5 left-3 pointer-events-none"
              />
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full bg-primary-light text-primary hover:bg-primary-subtle hover:text-primary shrink-0 cursor-pointer"
                />
              }
            >
              <SlOptionsVertical size={14} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44 rounded-xl bg-surface text-text-base border-border-color shadow-lg"
            >
              <DropdownMenuItem
                onClick={() => handleNewGroup()}
                className="cursor-pointer gap-2 hover:bg-sidebar-hover"
              >
                <MdGroupAdd size={16} />
                <span>New group</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleSettings()}
                className="cursor-pointer gap-2 hover:bg-sidebar-hover"
              >
                <IoMdSettings size={16} />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border-color" />
              <DropdownMenuItem
                variant="destructive"
                onClick={logout}
                className="cursor-pointer gap-2 text-red-500 focus:text-red-500"
              >
                <IoIosLogOut size={16} />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Chat section */}
      <div className="flex flex-col flex-1 min-h-0  px-4 pb-3">
        {activeTab === "chats" && <Chats />}
      </div>

      {/* Overlays */}
      {newGroup && (
        <div className="absolute inset-0 z-10">
          <NewGroup />
        </div>
      )}
      {settings && (
        <div className="absolute inset-0 z-10">
          <Settings />
        </div>
      )}
      {myProfileOpen && (
        <div className="absolute inset-0 z-10">
          <MyProfile setProfile={setMyProfileOpen} />
        </div>
      )}
    </div>
  );
};
