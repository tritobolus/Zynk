import React, { useState } from "react";
import { useCC } from "../../context/Context";
import { IoMdClose } from "react-icons/io";
import { CgProfile } from "react-icons/cg";
import { IoSettingsSharp } from "react-icons/io5";

import { GroupInfo } from "./GroupProfile UI/GroupInfo";
import { GroupSettings } from "./GroupProfile UI/GroupSettings";
import { Avatar } from "./Avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const GroupProfile = ({ setShowProfile, group }) => {
  const { users, loginUser, avatarShapeClass } = useCC();
  const admin = users.find((u) => u._id === group.superAdminId);
  const [tab, setTab] = useState("info");
  const isAdmin =
    group.adminId.includes(loginUser._id) ||
    group.superAdminId === loginUser._id;

  return (
    <div className="flex flex-col text-text-base bg-sidebar h-dvh w-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border-subtle bg-surface flex justify-between items-center shrink-0">
        <p className="font-bold text-base text-text-base">
          Group {tab === "info" ? "Info" : "Settings"}
        </p>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShowProfile(false)}
          className="h-8 w-8 rounded-full bg-primary-light hover:bg-primary-subtle text-primary cursor-pointer"
          title="Close"
        >
          <IoMdClose size={18} />
        </Button>
      </div>

      {/* Group Identity */}
      <div className="flex flex-col items-center gap-y-2 pt-5 pb-3 px-4 shrink-0">
        <Avatar
          src={group.profileImage}
          name={group.groupName}
          className="h-24 w-24"
          shapeClass={avatarShapeClass}
          borderClass="border-[3px] border-primary-subtle"
          textClass="text-3xl font-bold"
        />
        <div className="flex flex-col gap-y-0.5 justify-center items-center text-center">
          <p className="text-xl font-bold text-text-base">{group.groupName}</p>
          <p className="font-mono text-xs text-text-muted">
            created_by: {admin?.username || "Unknown"}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pb-2">
        {tab === "info" && <GroupInfo group={group} admin={admin} />}
        {tab === "settings" && <GroupSettings group={group} admin={admin} />}
      </div>

      {/* Bottom Tab Switcher */}
      {isAdmin && (
        <div className="px-4 py-3 border-t border-border-subtle bg-sidebar shrink-0">
          <Tabs value={tab} onValueChange={setTab} className="w-full gap-0">
            <TabsList className="w-full group-data-horizontal/tabs:h-11 p-1 rounded-full bg-surface-2 border border-border-color/70">
              <TabsTrigger
                value="info"
                className="flex-1 h-full rounded-full gap-1.5 text-sm font-medium text-text-secondary data-active:bg-surface data-active:text-primary data-active:font-semibold data-active:shadow-xs cursor-pointer"
              >
                <CgProfile size={16} />
                <span>Info</span>
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="flex-1 h-full rounded-full gap-1.5 text-sm font-medium text-text-secondary data-active:bg-surface data-active:text-primary data-active:font-semibold data-active:shadow-xs cursor-pointer"
              >
                <IoSettingsSharp size={16} />
                <span>Settings</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      )}
    </div>
  );
};
