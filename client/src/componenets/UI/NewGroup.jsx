import React, { useState } from "react";
import { useCC } from "../../context/Context";
import { IoMdSearch } from "react-icons/io";
import { toast } from "sonner";
import { SearchChats } from "../../config/SearchChats";
import axios from "axios";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

export const NewGroup = () => {
  const { users, userId, handleNewGroup, getGroups, avatarShapeClass } = useCC();
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [query, setQuery] = useState("");

  const handleSelectUser = (targetUserId) => {
    setSelectedUsers((prev) => {
      if (prev.includes(targetUserId)) {
        return prev.filter((id) => id !== targetUserId);
      } else {
        return [...prev, targetUserId];
      }
    });
  };

  const handleCreateGroup = async () => {
    if (!groupName || selectedUsers.length < 1) {
      toast.error("Group name & members are required!");
      return;
    }
    try {
      const groupData = {
        groupName,
        superAdminId: userId,
        members: selectedUsers,
      };
      await axios.post(BACKEND_URL + "/group/create", groupData);
      toast.success("Group created!");
      getGroups();
      handleNewGroup();
    } catch (error) {
      console.log(error);
      toast.error("Failed to create group");
    }
  };

  const filteredUsers = query
    ? SearchChats(users, query).map((r) => r.item)
    : users;

  return (
    <div className="p-5 flex flex-col gap-y-3 h-dvh bg-sidebar text-text-base">
      <h1 className="text-center text-xl font-semibold">New Group</h1>

      <div className="flex flex-col gap-1">
        <Label htmlFor="groupname" className="text-sm text-text-muted">
          Group Name
        </Label>
        <Input
          id="groupname"
          name="groupname"
          type="text"
          placeholder="Enter group name"
          onChange={(e) => setGroupName(e.target.value)}
          className="h-10 bg-input-bg text-text-base rounded-xl border-border-color focus-visible:border-primary focus-visible:ring-primary-subtle"
        />
      </div>

      <div className="relative">
        <Input
          type="text"
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users..."
          className="h-10 pl-8 bg-input-bg text-text-base rounded-xl border-border-color focus-visible:border-primary focus-visible:ring-primary-subtle w-full"
        />
        <IoMdSearch
          size={20}
          className="absolute top-2.5 left-2 text-text-dim pointer-events-none"
        />
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="flex flex-col gap-y-1 pr-2">
          {filteredUsers
            .filter((user) => user._id !== userId)
            .map((user) => {
              const isChecked = selectedUsers.includes(user._id);
              return (
                <div
                  key={user._id}
                  onClick={() => handleSelectUser(user._id)}
                  className="flex justify-between items-center gap-x-4 hover:bg-sidebar-hover p-1.5 rounded-xl hover:cursor-pointer transition-all duration-100"
                >
                  <div className="relative flex justify-center items-center gap-x-2">
                    <Avatar
                      src={user.profileImage}
                      name={user.username}
                      className="h-10 w-10"
                      shapeClass={avatarShapeClass}
                      borderClass="border border-border-color"
                    />
                    <p className="text-base font-medium text-center">
                      {user.username}
                    </p>
                  </div>

                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() => handleSelectUser(user._id)}
                    onClick={(e) => e.stopPropagation()}
                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary cursor-pointer"
                  />
                </div>
              );
            })}
        </div>
      </ScrollArea>

      <div className="flex justify-between px-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            if (window.innerWidth < 768 && window.history.state?.zynkView === "overlay") {
              window.history.back();
            } else {
              handleNewGroup();
            }
          }}
          className="bg-surface-2 hover:bg-sidebar-hover text-text-base rounded-xl px-8 h-11 cursor-pointer"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => handleCreateGroup()}
          className="bg-primary text-white rounded-xl px-8 h-11 hover:bg-primary-hover active:scale-95 transition-all duration-200 cursor-pointer"
        >
          Create
        </Button>
      </div>
    </div>
  );
};
