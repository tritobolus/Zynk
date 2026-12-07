import React from "react";
import { Card } from "@/components/ui/card";

export const RightSideTemp = () => {
  return (
    <div className="flex-1 flex flex-col justify-center items-center p-8 text-center">
      <Card className="rounded-3xl bg-surface ring-1 ring-border-color px-10 py-10 shadow-xs max-w-sm w-full flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl text-4xl bg-primary flex items-center justify-center text-white font-bold shadow-xs">
          Z
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-text-base tracking-tight">
            Welcome to <span className="text-primary">Zynk</span>
          </h1>
          <p className="text-sm text-text-muted leading-relaxed">
            Select a conversation from the sidebar to start messaging
          </p>
        </div>

        <div className="w-12 h-1 bg-primary rounded-full mt-1" />
      </Card>
    </div>
  );
};
