import React from "react";
import { IoClose } from "react-icons/io5";
import { BACKEND_URL } from "../../../constants";

import { useCC } from "../../../context/Context";
import axios from "axios";
import { Avatar } from "../Avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const AddMember = ({ setIsAddAdmin, group }) => {
  const { users, getGroups, avatarShapeClass } = useCC();

  const remainMembers = users.filter(
    (user) => !group.members.includes(user._id)
  );

  const addMember = async (newMemberId) => {
    try {
      await axios.patch(BACKEND_URL + "/group/addMember", {
        newMemberId,
        groupId: group._id,
      });
      getGroups();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex flex-col max-h-[75dvh] text-text-base">
      <DialogHeader className="px-4 py-3 border-b border-border-subtle flex-row items-center justify-between">
        <DialogTitle className="text-base font-bold text-text-base">
          Add Members
        </DialogTitle>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setIsAddAdmin(false)}
          className="h-8 w-8 rounded-full bg-primary-light hover:bg-primary-subtle text-primary cursor-pointer"
        >
          <IoClose size={18} />
        </Button>
      </DialogHeader>

      {remainMembers.length < 1 ? (
        <p className="text-text-muted text-sm text-center py-10 px-4">
          All users have been added.
        </p>
      ) : (
        <ScrollArea className="max-h-80">
          <div className="divide-y divide-border-subtle">
            {remainMembers.map((user) => (
              <div
                key={user._id}
                className="flex gap-x-3 justify-between items-center px-4 py-2.5 hover:bg-surface-hover transition-colors"
              >
                <div className="flex gap-x-3 items-center min-w-0">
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

                <Button
                  type="button"
                  size="sm"
                  onClick={() => addMember(user._id)}
                  className="rounded-full px-4 h-8 bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Add
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};
