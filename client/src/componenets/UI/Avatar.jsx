import React from "react";
import { FaUser } from "react-icons/fa";
import {
  Avatar as ShadcnAvatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export const Avatar = ({
  src,
  name = "",
  shapeClass = "rounded-full",
  className = "w-10 h-10",
  alt = "",
  borderClass = "border border-primary",
  textClass = "",
}) => {
  const initial = name?.trim() ? name.trim()[0].toUpperCase() : null;
  const hasSrc = src && typeof src === "string" && src.trim() !== "";
  const hasTextSizeInClassName = /\btext-(xs|sm|base|lg|xl|\dxl|\[[^\]]+\])\b/.test(className);

  return (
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
};
