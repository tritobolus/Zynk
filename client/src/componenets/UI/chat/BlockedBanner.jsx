import React from "react";
import { CgUnblock } from "react-icons/cg";
import { Button } from "@/components/ui/button";

export const BlockedBanner = ({ loginUser, user, unBlockUser }) => {
  if (loginUser?.blocked?.includes(user?._id)) {
    return (
      <div className="flex gap-x-4 justify-center items-center px-4 py-3.5 bg-surface text-text-base border-t border-border-color">
        <div className="flex gap-x-1 text-sm">
          <p className="text-text-muted">You blocked</p>
          <p className="font-semibold">{user?.username}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => unBlockUser(user?._id)}
          className="rounded-full bg-surface-2 hover:bg-sidebar-hover text-text-base gap-1.5 cursor-pointer"
        >
          <CgUnblock size={15} />
          <span>Unblock</span>
        </Button>
      </div>
    );
  }

  if (loginUser?.blockedBy?.includes(user?._id)) {
    return (
      <div className="flex gap-x-1 justify-center items-center px-4 py-4 bg-surface text-text-muted text-sm border-t border-border-color">
        <p className="font-semibold text-text-base">{user?.username}</p>
        <p>blocked you</p>
      </div>
    );
  }

  return null;
};
