import React, { useState } from "react";
import { useCC } from "../../context/Context";
import { All } from "./Chats UI/All";
import { Direct } from "./Chats UI/Direct";
import { Groups } from "./Chats UI/Groups";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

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
    <div className="flex flex-col flex-1 min-h-0 gap-y-1 rounded-4xl border bg-sidebar border-border-color px-3 pt-3">
      <Tabs value={tab} onValueChange={setTab} className="w-full gap-0">
        <TabsList
          variant="line"
          className="w-full justify-center gap-x-4 bg-transparent p-0 pb-1"
        >
          <TabsTrigger
            value="all"
            className="text-sm font-semibold text-text-muted data-active:text-primary after:bg-primary cursor-pointer"
          >
            All
          </TabsTrigger>
          <TabsTrigger
            value="direct"
            className="text-sm font-semibold text-text-muted data-active:text-primary after:bg-primary cursor-pointer"
          >
            Direct
          </TabsTrigger>
          <TabsTrigger
            value="groups"
            className="text-sm font-semibold text-text-muted data-active:text-primary after:bg-primary cursor-pointer"
          >
            Groups
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Separator className="bg-border-subtle mb-1" />

      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar">
        {tab === "all" && <All tab={tab} tabData={tabData} />}
        {tab === "direct" && <Direct tab={tab} tabData={tabData} />}
        {tab === "groups" && <Groups tab={tab} tabData={tabData} />}
      </div>
    </div>
  );
};
