import React from "react";
import { FaUser } from "react-icons/fa";
import {
  Avatar as ShadcnAvatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const getStatusDotStyle = (shapeClass) => {
  if (!shapeClass) return { right: "14.64%", bottom: "14.64%" };

  if (shapeClass.includes("rounded-full")) {
    return { right: "14.64%", bottom: "14.64%" };
  }
  if (shapeClass.includes("rounded-2xl")) {
    return { right: "5px", bottom: "5px" };
  }
  if (shapeClass.includes("60%_40%_30%_70%")) {
    // blob2: rx = 30%, ry = 70%
    return { right: "11.5%", bottom: "14.8%" };
  }
  if (shapeClass.includes("0%_100%_100%_100%")) {
    // teardrop: 0% 100% 100% 100% scales to 0% 50% 50% 50% per CSS spec
    return { right: "14.64%", bottom: "14.64%" };
  }
  // wobbly: rx = 60%, ry = 60%
  return { right: "17.57%", bottom: "17.57%" };
};

export const Avatar = ({
  src,
  name = "",
  shapeClass = "rounded-full",
  className = "w-10 h-10",
  alt = "",
  borderClass = "border border-primary",
  textClass = "",
  showStatus = false,
  isOnline = false,
  statusClassName = "h-3 w-3 border-2 border-surface",
}) => {
  const initial = name?.trim() ? name.trim()[0].toUpperCase() : null;
  const hasSrc = src && typeof src === "string" && src.trim() !== "";
  const hasTextSizeInClassName = /\btext-(xs|sm|base|lg|xl|\dxl|\[[^\]]+\])\b/.test(className);

  const avatarEl = (
    <ShadcnAvatar
      className={cn(
        "shrink-0 select-none overflow-hidden after:hidden",
        shapeClass,
        borderClass,
        className
      )}
      title={name}
    >
      {hasSrc && (
        <AvatarImage
          src={src}
          alt={alt || name || "avatar"}
          className={cn("object-cover", shapeClass)}
        />
      )}
      <AvatarFallback
        className={cn(
          "bg-primary-subtle text-primary font-semibold",
          hasTextSizeInClassName && !textClass && "text-[1em]",
          shapeClass,
          textClass
        )}
      >
        {initial ? (
          <span className="leading-none text-center">{initial}</span>
        ) : (
          <FaUser className="opacity-70 text-xs" />
        )}
      </AvatarFallback>
    </ShadcnAvatar>
  );

  if (!showStatus) return avatarEl;

  return (
    <div className="relative inline-flex shrink-0">
      {avatarEl}
      <span
        style={getStatusDotStyle(shapeClass)}
        className={cn(
          "absolute rounded-full translate-x-1/2 translate-y-1/2 pointer-events-none",
          isOnline ? "bg-green-500" : "bg-slate-400",
          statusClassName
        )}
      />
    </div>
  );
};
