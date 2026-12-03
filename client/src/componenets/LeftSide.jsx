import React, { useEffect, useState } from "react";
import { useCC } from "../context/Context";
import axios from "axios";
import { toast } from "sonner";
import { BACKEND_URL } from "../constants";

import { SlOptionsVertical } from "react-icons/sl";
import { IoMdSearch, IoMdSettings } from "react-icons/io";
import { IoIosArrowDropdownCircle, IoIosArrowDropupCircle, IoIosLogOut } from "react-icons/io";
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
    users,
    onlineUsers,
    handleNewGroup,
    handleSettings,
    newGroup,
    settings,
    userId,
    setCurrentRightWindow,
    setCurrentRightWindowType,
    loginUser,
    setQuery,
    avatarShapeClass,
  } = useCC();

  const [activeTab] = useState("chats");
  const [profile, setProfile] = useState(false);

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
    <div className="relative flex flex-col px-1 h-screen bg-sidebar text-text-base animation border-r border-border-color">
      {/* header */}
      <div className="flex flex-col gap-y-5 mx-5 my-2 mb-0">
        <div className="flex justify-between items-center shrink-0 mb-1">
          <div className="flex gap-x-3 justify-center items-center">
            <div
              onClick={() => setProfile(!profile)}
              className="relative bg-surface-2 w-14 rounded-r-4xl rounded-l-2xl flex flex-col leading-tight hover:cursor-pointer z-10"
            >
              <Avatar
                src={loginUser?.profileImage}
                name={loginUser?.username}
                className="h-8 w-8 text-xs -ml-2 shrink-0"
                shapeClass="rounded-full"
                borderClass="border border-primary"
              />
              {!profile && (
                <IoIosArrowDropdownCircle
                  size={14}
                  className="absolute top-2.5 right-1 text-text-muted"
                />
              )}
              {profile && (
                <IoIosArrowDropupCircle
                  size={14}
                  className="absolute top-2.5 right-1.5 text-text-muted"
                />
              )}
            </div>

            {/* search chat */}
            <div className="relative rounded-4xl bg-input-bg">
              <Input
                type="text"
                onChange={(e) => setQuery(e.target.value)}
                placeholder="search chats..."
                className="pl-10 pr-4 h-9 rounded-4xl border-0 shadow-none bg-transparent text-text-base placeholder:text-text-dim focus-visible:ring-1 focus-visible:ring-primary"
              />
              <IoMdSearch
                size={18}
                className="absolute text-text-muted top-2.5 left-3 pointer-events-none"
              />
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-primary hover:bg-sidebar-hover -mr-2 cursor-pointer"
                />
              }
            >
              <SlOptionsVertical className="text-primary" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40 bg-surface text-text-base border-border-color shadow-lg"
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
      <div className="flex flex-col flex-1 min-h-0 rounded-4xl mb-2 bg-surface-2 mt-2">
        <div
          className={`${onlineUsers.length < 1 && "hidden"} flex w-85 flex-shrink-0 justify-center overflow-x-auto gap-x-2`}
        >
          {onlineUsers
            ?.filter((user) => user !== userId)
            .map((user) => {
              const current = users?.find((u) => u._id === user);
              if (!current) return null;

              return (
                <div
                  key={user}
                  onClick={() => {
                    setCurrentRightWindow(current._id);
                    setCurrentRightWindowType("private");
                  }}
                  className="relative my-1 cursor-pointer"
                >
                  <Avatar
                    src={current.profileImage}
                    name={current.username}
                    className="w-9 h-9 text-xs"
                    shapeClass={avatarShapeClass}
                    borderClass="border border-primary"
                  />
                  <div className="absolute bottom-1 border border-sidebar -right-[1px] h-2 w-2 rounded-full bg-green-500"></div>
                </div>
              );
            })}
        </div>
        {activeTab === "chats" && <Chats />}
      </div>

      {/* Overlays */}
      <div className="absolute top-0 w-full right-0 rounded-2xl">
        {newGroup && <NewGroup />}
      </div>
      <div className="absolute top-0 w-full right-0 rounded-2xl">
        {settings && <Settings />}
      </div>
      <div className="absolute w-full top-0 right-0">
        {profile && <MyProfile setProfile={setProfile} />}
      </div>
    </div>
  );
};
