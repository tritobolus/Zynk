import React from "react";
import { FaUser } from "react-icons/fa";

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

  if (src && typeof src === "string" && src.trim() !== "") {
    return (
      <img
        src={src}
        alt={alt || name || "avatar"}
        className={`${className} object-cover overflow-hidden ${shapeClass} ${borderClass}`}
      />
    );
  }

  return (
    <div
      className={`${className} ${shapeClass} ${borderClass} bg-primary-subtle text-primary font-semibold flex items-center justify-center select-none shrink-0 ${textClass}`}
      title={name}
    >
      {initial ? (
        <span className="leading-none text-center">{initial}</span>
      ) : (
        <FaUser className="opacity-70 text-xs" />
      )}
    </div>
  );
};
