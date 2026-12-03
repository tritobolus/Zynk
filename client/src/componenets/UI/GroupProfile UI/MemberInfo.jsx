import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { IoMdRemoveCircleOutline } from "react-icons/io";
import { MdOutlineAdminPanelSettings } from "react-icons/md";
import axios from "axios";
import { BACKEND_URL } from "../../../constants";
import { useCC } from "../../../context/Context";
import { Avatar } from "../Avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const MemberInfo = ({ member, setShowInfo, group }) => {
  const { loginUser, getGroups } = useCC();

  // Date formatter
  const formatDate = (dateString) => {
    const date = new Date(dateString);

    const day = date.getDate();
    const year = date.getFullYear();

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const getOrdinal = (n) => {
      if (n > 3 && n < 21) return "th";
      switch (n % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    };

    return `${day}${getOrdinal(day)} ${months[date.getMonth()]}, ${year}`;
  };

  const removeMember = async (removeMemberId, groupId) => {
    try {
      const res = await axios.patch(BACKEND_URL + "/group/removeMemeber", {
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
      const res = await axios.patch(BACKEND_URL + "/group/makeAdmin", {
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
      const res = await axios.patch(BACKEND_URL + "/group/removeAdmin", {
        memberId,
        groupId,
      });
      getGroups();
      setShowInfo(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="h-90 w-80 bg-surface border border-border-color rounded-2xl p-5 flex flex-col gap-4 text-text-base">
      {/* Header */}
      <div className="flex justify-between items-center  pb-2">
        <p className="text-lg font-semibold text-text-base">Member Info</p>
        <IoClose
          onClick={() => setShowInfo(false)}
          className="text-text-muted hover:text-red-500 cursor-pointer text-xl"
        />
      </div>

      {/* Profile */}
      <div className="flex items-center gap-4">
        <Avatar
          className="h-14 w-14"
          shapeClass="rounded-full"
          borderClass="border border-primary"
          src={member?.profileImage}
          name={member?.username}
          textClass="text-xl"
        />
        <div>
          <p className="text-lg font-semibold text-text-base">
            {member?.username}
          </p>
          <p className="text-sm text-text-muted">
            {member?.bio || "No bio available"}
          </p>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1 text-sm text-text-muted">
        <p>
          <span className="font-medium text-text-base">Email:</span>{" "}
          {member?.email}
        </p>
        <p>
          <span className="font-medium text-text-base">User since:</span>{" "}
          {member?.createdAt ? formatDate(member.createdAt) : "N/A"}
        </p>
      </div>

      {/* Actions */}
      {(loginUser?._id?.toString() === group?.superAdminId?.toString() ||
        group.adminId.includes(loginUser._id)) &&
        member._id !== group?.superAdminId && (
          <div className="flex flex-col gap-2 mt-2">
            {/* Make / Remove Admin */}
            {group.adminId.includes(member._id) ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => removeAdmin(member._id, group._id)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 hover:text-red-600 cursor-pointer"
              >
                <IoMdRemoveCircleOutline size={18} />
                <span>Remove as admin</span>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => makeAdmin(member._id, group._id)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white cursor-pointer"
              >
                <MdOutlineAdminPanelSettings size={18} />
                <span>Make as admin</span>
              </Button>
            )}

            {/* Remove Member */}
            <Button
              type="button"
              variant="ghost"
              onClick={() => removeMember(member._id, group._id)}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-600 transition cursor-pointer"
            >
              <IoMdRemoveCircleOutline size={18} />
              <span>Remove from group</span>
            </Button>
          </div>
        )}
      {member._id === group?.superAdminId && (
        <Badge className="px-4 py-2 bg-green-500 text-white rounded justify-center h-auto">
          Creator of this group
        </Badge>
      )}
    </div>
  );
};
