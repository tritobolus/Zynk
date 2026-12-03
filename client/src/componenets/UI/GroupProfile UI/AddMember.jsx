import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { BACKEND_URL } from "../../../constants";

import { useCC } from "../../../context/Context";
import axios from "axios";
import { Avatar } from "../Avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export const AddMember = ({ setIsAddAdmin, group }) => {
  const { users, getGroups } = useCC();

  const remainMembers = users.filter(
    (user) => !group.members.includes(user._id),
  );

  const addMember = async (newMemberId) => {
    try {
      const res = await axios.patch(BACKEND_URL + "/group/addMember", {
        newMemberId,
        groupId: group._id,
      });
      getGroups();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-surface border border-border-color rounded-2xl h-90 w-77 p-2 flex flex-col gap-y-2 text-text-base">
      <div className="flex justify-between">
        <h2 className="text-lg text-primary font-semibold">Add Members</h2>
        <IoClose
          size={25}
          onClick={() => setIsAddAdmin(false)}
          className="font-bold text-primary hover:cursor-pointer"
        />
      </div>

      {/* Show remaining users */}
      {remainMembers.length < 1 ? (
        <p className="text-text-muted text-center mt-10">
          All users have been added.
        </p>
      ) : (
        <ScrollArea className="flex-1 min-h-0">
          <div className="flex flex-col p-1 gap-y-2">
            {remainMembers.map((user) => (
              <div key={user._id} className="flex gap-x-2 justify-between items-center">
                <div className="flex gap-x-2 items-center">
                  <Avatar
                    src={user.profileImage}
                    name={user.username}
                    className="h-10 w-10"
                    shapeClass="rounded-full"
                  />

                  <p className="text-base font-medium">{user.username}</p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => addMember(user._id)}
                  className="rounded-md px-4 bg-primary hover:bg-primary-hover text-white cursor-pointer"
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
