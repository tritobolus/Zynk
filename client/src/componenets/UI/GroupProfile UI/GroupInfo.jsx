import React, { useState } from "react";
import { useCC } from "../../../context/Context";
import { IoPersonAddSharp } from "react-icons/io5";
import { SlOptionsVertical } from "react-icons/sl";

import { AddMember } from "./AddMember";
import { MemberInfo } from "./MemberInfo";
import { Avatar } from "../Avatar";
import { Badge } from "@/components/ui/badge";

export const GroupInfo = ({ group, admin }) => {
  const { onlineUsers, userId, users, loginUser } = useCC();
  const [isAddAdmin, setIsAddAdmin] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [member, setMember] = useState(null);
  return (
    <>
      <div className="relative flex flex-col gap-y-3 flex-1 h-full min-h-0 overflow-hidden">
        {/* BIO */}
        <div className="flex flex-col gap-y-1 shrink-0">
          <p className="text-primary text-md font-semibold">Description: </p>
          <p>{group.bio}</p>
        </div>

        {/* members */}
        <div className="flex flex-col gap-y-1 flex-1 min-h-0">
          <div className="flex justify-between items-center shrink-0">
            <p className="text-primary text-md font-semibold">Members: </p>

            {(loginUser._id === group.superAdminId ||
              group.adminId.includes(loginUser._id)) && (
              <IoPersonAddSharp
                onClick={() => setIsAddAdmin(!isAddAdmin)}
                className="text-primary text-md font-semibold hover:cursor-pointer"
              />
            )}
          </div>

          <div className="flex flex-col gap-y-2 p-1 flex-1 min-h-0 overflow-y-auto hide-scrollbar">
              {group.members?.map((member) => {
                const memberUser = users.find((u) => u._id === member);

                return (
                  <div
                    onClick={() => {
                      if (memberUser._id === loginUser._id) return;
                      {
                        (setShowInfo(true), setMember(memberUser));
                      }
                    }}
                    key={member}
                    className="flex justify-between items-center hover:cursor-pointer "
                  >
                    <div className="flex gap-x-3 items-center">
                      <Avatar
                        src={memberUser?.profileImage}
                        name={memberUser?.username}
                        className="h-10 w-10"
                        shapeClass="rounded-full"
                      />

                      <div className="flex flex-col justify-center">
                        <div className="flex gap-x-1 items-center">
                          <p className="text-md font-semibold">
                            {memberUser?.username}
                          </p>
                          {(memberUser._id === group.superAdminId ||
                            group.adminId.includes(memberUser._id)) && (
                            <Badge
                              variant="outline"
                              className="text-[10px] px-1.5 py-0 h-4 text-text-muted border-border-color"
                            >
                              admin
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm">{memberUser?.bio}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
        {isAddAdmin && (
          <div className="absolute top-0 right-0">
            <AddMember setIsAddAdmin={setIsAddAdmin} group={group} />
          </div>
        )}
        {showInfo && (
          <div className="absolute top-0 right-0">
            <MemberInfo
              member={member}
              setShowInfo={setShowInfo}
              group={group}
            />
          </div>
        )}
      </div>
    </>
  );
};
