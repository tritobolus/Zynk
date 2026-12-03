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

  return (
    <div className="flex flex-col gap-y-3 text-text-base bg-sidebar h-dvh w-full md:shadow-2xl p-4 py-6 transition-all duration-500">
      <div className="flex justify-between items-center">
        <p className="font-bold text-lg">
          Group {tab === "info" ? "Info" : "Settings"}
        </p>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setShowProfile(false)}
          className="cursor-pointer rounded-full"
        >
          <IoMdClose size={20} />
        </Button>
      </div>

      <div className="flex flex-col items-center gap-y-2">
        <div className="flex flex-col leading-tight">
          <Avatar
            src={group.profileImage}
            name={group.groupName}
            className="h-35 w-35"
            shapeClass={avatarShapeClass}
            borderClass="border border-primary"
            textClass="text-5xl font-bold"
          />
        </div>
        <div className="flex flex-col gap-y-1 justify-center items-center">
          <p className="text-2xl font-semibold">{group.groupName}</p>
          <p className="text-text-muted">
            created_by:{" "}
            {users.find((user) => user._id === group.superAdminId)?.username}
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {tab === "info" && <GroupInfo group={group} admin={admin} />}
        {tab === "settings" && <GroupSettings group={group} admin={admin} />}
      </div>

      {(group.adminId.includes(loginUser._id) ||
        group.superAdminId === loginUser._id) && (
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="w-full justify-around bg-surface-2 rounded-xl h-10">
            <TabsTrigger
              value="info"
              className="flex-1 gap-1.5 data-active:text-primary cursor-pointer"
            >
              <CgProfile size={18} />
              <span className="text-xs">Info</span>
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="flex-1 gap-1.5 data-active:text-primary cursor-pointer"
            >
              <IoSettingsSharp size={18} />
              <span className="text-xs">Settings</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
    </div>
  );
};
