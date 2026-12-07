import React from "react";
import { IoClose } from "react-icons/io5";
import { IoMdRemoveCircleOutline } from "react-icons/io";
import { MdOutlineAdminPanelSettings } from "react-icons/md";
import axios from "axios";
import { BACKEND_URL } from "../../../constants";
import { useCC } from "../../../context/Context";
import { Avatar } from "../Avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const MemberInfo = ({ member, setShowInfo, group }) => {
  const { loginUser, getGroups, avatarShapeClass } = useCC();

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const year = date.getFullYear();
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const getOrdinal = (n) => {
      if (n > 3 && n < 21) return "th";
      switch (n % 10) {
        case 1: return "st";
        case 2: return "nd";
        case 3: return "rd";
        default: return "th";
      }
    };
    return `${day}${getOrdinal(day)} ${months[date.getMonth()]}, ${year}`;
  };

  const removeMember = async (removeMemberId, groupId) => {
    try {
      await axios.patch(BACKEND_URL + "/group/removeMemeber", {
        removeMemberId,
        groupId,
      });
      getGroups();
      setShowInfo(false);
    } catch (error) {
      console.log(error);
    }
  };

  const makeAdmin = async (memberId, groupId) => {
    try {
      await axios.patch(BACKEND_URL + "/group/makeAdmin", {
        memberId,
        groupId,
      });
      getGroups();
      setShowInfo(false);
    } catch (error) {
      console.log(error);
    }
  };

  const removeAdmin = async (memberId, groupId) => {
    try {
      await axios.patch(BACKEND_URL + "/group/removeAdmin", {
        memberId,
        groupId,
      });
      getGroups();
      setShowInfo(false);
    } catch (error) {
      console.log(error);
    }
  };

  const canManage =
    (loginUser?._id?.toString() === group?.superAdminId?.toString() ||
      group.adminId.includes(loginUser._id)) &&
    member._id !== group?.superAdminId;

  return (
    <div className="flex flex-col text-text-base bg-sidebar">
      {/* Header */}
      <DialogHeader className="px-4 py-3 border-b border-border-subtle bg-surface flex-row items-center justify-between">
        <DialogTitle className="text-base font-bold text-text-base">
          Member Info
        </DialogTitle>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShowInfo(false)}
          className="h-8 w-8 rounded-full bg-primary-light hover:bg-primary-subtle text-primary cursor-pointer"
        >
          <IoClose size={18} />
        </Button>
      </DialogHeader>

      <div className="p-4 flex flex-col gap-4">
        {/* Profile */}
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 shadow-xs flex-row items-center gap-3.5">
          <Avatar
            className="h-14 w-14 text-lg"
            shapeClass={avatarShapeClass}
            borderClass="border-2 border-primary-subtle"
            src={member?.profileImage}
            name={member?.username}
          />
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold text-text-base truncate">
              {member?.username}
            </p>
            <p className="text-xs text-text-muted truncate mt-0.5">
              {member?.bio || "No bio available"}
            </p>
          </div>
        </Card>

        {/* Details */}
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color py-0 gap-0 shadow-xs overflow-hidden divide-y divide-border-subtle text-sm">
          <div className="px-4 py-2.5 flex justify-between gap-2">
            <span className="text-text-muted text-xs font-medium">Email</span>
            <span className="text-text-base text-xs font-medium truncate">
              {member?.email}
            </span>
          </div>
          <div className="px-4 py-2.5 flex justify-between gap-2">
            <span className="text-text-muted text-xs font-medium">User since</span>
            <span className="text-text-base text-xs font-medium">
              {member?.createdAt ? formatDate(member.createdAt) : "N/A"}
            </span>
          </div>
        </Card>

        {/* Actions */}
        {canManage && (
          <div className="flex flex-col gap-2">
            {group.adminId.includes(member._id) ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => removeAdmin(member._id, group._id)}
                className="h-10 rounded-full gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 cursor-pointer font-semibold"
              >
                <IoMdRemoveCircleOutline size={17} />
                <span>Remove as admin</span>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => makeAdmin(member._id, group._id)}
                className="h-10 rounded-full gap-2 bg-primary hover:bg-primary-hover text-white cursor-pointer font-semibold"
              >
                <MdOutlineAdminPanelSettings size={17} />
                <span>Make as admin</span>
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              onClick={() => removeMember(member._id, group._id)}
              className="h-10 rounded-full gap-2 bg-red-500/10 text-red-600 hover:bg-red-500/20 cursor-pointer font-semibold"
            >
              <IoMdRemoveCircleOutline size={17} />
              <span>Remove from group</span>
            </Button>
          </div>
        )}

        {member._id === group?.superAdminId && (
          <Badge className="px-4 py-2 bg-emerald-50 text-emerald-700 border-0 rounded-full justify-center h-auto font-semibold">
            Creator of this group
          </Badge>
        )}
      </div>
    </div>
  );
};
