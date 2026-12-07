import React, { useState } from "react";
import { useCC } from "../../../context/Context";
import { IoPersonAddSharp } from "react-icons/io5";

import { AddMember } from "./AddMember";
import { MemberInfo } from "./MemberInfo";
import { Avatar } from "../Avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export const GroupInfo = ({ group }) => {
  const { users, loginUser, avatarShapeClass } = useCC();
  const [isAddAdmin, setIsAddAdmin] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [member, setMember] = useState(null);

  const canManage =
    loginUser._id === group.superAdminId ||
    group.adminId.includes(loginUser._id);

  return (
    <>
      <div className="flex flex-col gap-y-4 flex-1 h-full min-h-0 overflow-y-auto hide-scrollbar py-2">
        {/* Description */}
        <div className="shrink-0">
          <p className="text-[11px] font-semibold text-primary uppercase tracking-wider px-1 mb-1.5">
            Description
          </p>
          <Card className="rounded-2xl bg-surface ring-1 ring-border-color px-4 py-3 shadow-xs">
            <p className="text-sm text-text-base leading-relaxed">{group.bio}</p>
          </Card>
        </div>

        {/* Members */}
        <div className="flex flex-col shrink-0">
          <div className="flex justify-between items-center px-1 mb-1.5">
            <p className="text-[11px] font-semibold text-primary uppercase tracking-wider">
              Members ({group.members?.length || 0})
            </p>

            {canManage && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAddAdmin(true)}
                className="h-7 px-2.5 rounded-full bg-primary-light hover:bg-primary-subtle text-primary text-xs font-semibold gap-1 cursor-pointer"
              >
                <IoPersonAddSharp size={13} />
                <span>Add</span>
              </Button>
            )}
          </div>

          <Card className="rounded-2xl bg-surface ring-1 ring-border-color py-0 gap-0 shadow-xs overflow-hidden divide-y divide-border-subtle">
            {group.members?.map((memberId) => {
              const memberUser = users.find((u) => u._id === memberId);
              if (!memberUser) return null;

              const isMemberAdmin =
                memberUser._id === group.superAdminId ||
                group.adminId.includes(memberUser._id);

              return (
                <div
                  key={memberId}
                  onClick={() => {
                    if (memberUser._id === loginUser._id) return;
                    setMember(memberUser);
                    setShowInfo(true);
                  }}
                  className={`flex items-center gap-x-3 px-3.5 py-2.5 transition-colors ${
                    memberUser._id === loginUser._id
                      ? "cursor-default"
                      : "hover:bg-surface-hover cursor-pointer"
                  }`}
                >
                  <Avatar
                    src={memberUser.profileImage}
                    name={memberUser.username}
                    className="h-10 w-10 text-sm"
                    shapeClass={avatarShapeClass}
                    borderClass="border border-primary-subtle"
                  />

                  <div className="flex flex-col justify-center min-w-0 flex-1">
                    <div className="flex gap-x-2 items-center">
                      <p className="text-sm font-semibold text-text-base truncate">
                        {memberUser.username}
                      </p>
                      {isMemberAdmin && (
                        <Badge className="bg-primary-light text-primary border-0 text-[11px] font-medium px-2 py-0 h-5 rounded-full shrink-0">
                          admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-text-muted truncate">
                      {memberUser.bio}
                    </p>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>

      {/* Add Member Dialog */}
      <Dialog open={isAddAdmin} onOpenChange={setIsAddAdmin}>
        <DialogContent
          showCloseButton={false}
          className="p-0 bg-surface border-border-color rounded-2xl overflow-hidden max-w-sm"
        >
          <AddMember setIsAddAdmin={setIsAddAdmin} group={group} />
        </DialogContent>
      </Dialog>

      {/* Member Info Dialog */}
      <Dialog
        open={showInfo && !!member}
        onOpenChange={(open) => {
          if (!open) setShowInfo(false);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="p-0 bg-surface border-border-color rounded-2xl overflow-hidden max-w-sm"
        >
          {member && (
            <MemberInfo
              member={member}
              setShowInfo={setShowInfo}
              group={group}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
