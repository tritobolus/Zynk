import React, { useState } from "react";
import { useCC } from "../../context/Context";
import { All } from "./Chats UI/All";
import { Direct } from "./Chats UI/Direct";
import { Groups } from "./Chats UI/Groups";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Chats = () => {
  const { users, onlineUsers, groups, userId } = useCC();
  const [tab, setTab] = useState("all");

  let tabData;
  if (tab === "direct") {
    tabData = users;
  } else if (tab === "all") {
    tabData = [...users, ...groups];
  } else if (tab === "active") {
    tabData = users.filter((user) => onlineUsers.includes(user._id));
  } else {
    tabData = groups.filter(
      (group) => group.adminId === userId || group.members.includes(userId)
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-y-3 pt-1 rounded-2xl">
      <Tabs value={tab} onValueChange={setTab} className="w-full gap-0 shrink-0">
        <TabsList className="w-full group-data-horizontal/tabs:h-10 p-1 rounded-full bg-surface-2 border border-border-color/70">
          <TabsTrigger
            value="all"
            className="flex-1 h-full rounded-full text-sm font-medium text-text-secondary data-active:bg-surface data-active:text-primary data-active:font-semibold data-active:shadow-xs cursor-pointer"
          >
            All
          </TabsTrigger>
          <TabsTrigger
            value="direct"
            className="flex-1 h-full rounded-full text-sm font-medium text-text-secondary data-active:bg-surface data-active:text-primary data-active:font-semibold data-active:shadow-xs cursor-pointer"
          >
            Direct
          </TabsTrigger>
          <TabsTrigger
            value="groups"
            className="flex-1 h-full rounded-full text-sm font-medium text-text-secondary data-active:bg-surface data-active:text-primary data-active:font-semibold data-active:shadow-xs cursor-pointer"
          >
            Groups
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar rounded-2xl pb-1">
        {tab === "all" && <All tab={tab} tabData={tabData} />}
        {tab === "direct" && <Direct tab={tab} tabData={tabData} />}
        {tab === "groups" && <Groups tab={tab} tabData={tabData} />}
      </div>
    </div>
  );
};
