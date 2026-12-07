import React, { useState } from "react";
import { useCC } from "../../context/Context";
import { IoMdSearch } from "react-icons/io";
import { toast } from "sonner";
import { SearchChats } from "../../config/SearchChats";
import axios from "axios";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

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
    <div className="flex flex-col h-dvh bg-sidebar text-text-base">
      {/* Header (leaves room on left for LeftSide profile pill) */}
      <div className="h-[60px] px-4 flex items-center justify-between shrink-0 border-b border-border-subtle bg-surface">
        <div className="w-[72px] shrink-0" />
        <h1 className="text-base font-bold text-text-base">New Group</h1>
        <Badge className="bg-primary-light text-primary border-0 rounded-full px-2.5 h-6 text-xs font-semibold shrink-0">
          {selectedUsers.length} selected
        </Badge>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 flex flex-col gap-y-4 p-4 pb-2">
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 gap-3 shadow-xs shrink-0">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="groupname" className="text-xs font-medium text-text-secondary">
              Group Name
            </Label>
            <Input
              id="groupname"
              name="groupname"
              type="text"
              placeholder="Enter group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="h-10 bg-input-bg text-sm  rounded-xl shadow-none"
            />
          </div>

          <div className="relative">
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users..."
              className="h-10 pl-9 text-sm rounded-xl w-full shadow-none"
            />
            <IoMdSearch
              size={18}
              className="absolute top-3 left-3 text-text-dim pointer-events-none"
            />
          </div>
        </Card>

        <div className="flex-1 min-h-0 flex flex-col">
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider px-1 mb-2 shrink-0">
            Add members
          </p>

          <Card className="flex-1 min-h-0 rounded-2xl bg-surface ring-1 ring-border-color py-0 gap-0 shadow-xs overflow-hidden">
            <div className="h-full overflow-y-auto hide-scrollbar">
              <div className="divide-y divide-border-subtle">
                {filteredUsers
                  .filter((user) => user._id !== userId)
                  .map((user) => {
                    const isChecked = selectedUsers.includes(user._id);
                    return (
                      <div
                        key={user._id}
                        onClick={() => handleSelectUser(user._id)}
                        className="flex justify-between items-center gap-x-3 hover:bg-surface-hover px-3.5 py-2.5 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-x-3 min-w-0">
                          <Avatar
                            src={user.profileImage}
                            name={user.username}
                            className="h-9 w-9 text-sm"
                            shapeClass={avatarShapeClass}
                            borderClass="border border-primary-subtle"
                          />
                          <p className="text-sm font-medium text-text-base truncate">
                            {user.username}
                          </p>
                        </div>

                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={() => handleSelectUser(user._id)}
                          onClick={(e) => e.stopPropagation()}
                          className="size-5 rounded-md border-border-color data-checked:bg-primary data-checked:border-primary cursor-pointer"
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 flex items-center gap-3 shrink-0 bg-sidebar border-t border-border-subtle">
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
          className="flex-1 bg-surface-2 hover:bg-sidebar-hover text-text-base font-semibold rounded-full h-10 cursor-pointer"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleCreateGroup}
          className="flex-1 bg-primary text-white font-semibold rounded-full h-10 hover:bg-primary-hover active:scale-95 transition-all duration-200 cursor-pointer"
        >
          Create Group
        </Button>
      </div>
    </div>
  );
};
