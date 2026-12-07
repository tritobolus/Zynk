import React, { useState, useEffect } from "react";
import { useCC } from "../../../context/Context";
import axios from "axios";
import { toast } from "sonner";
import { MdDone, MdOutlineEdit } from "react-icons/md";
import { BACKEND_URL } from "../../../constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const GroupSettings = ({ group }) => {
  const { getGroups, avatarShapeClass } = useCC();
  const [isGroupName, setIsGroupName] = useState(false);
  const [isBio, setIsBio] = useState(false);

  const [newGroupName, setNewGroupName] = useState("");
  const [newBio, setNewBio] = useState("");

  const [defaultAvatars, setDefaultAvatars] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setNewGroupName(group.groupName);
    setNewBio(group.bio);
  }, [group._id, group.groupName, group.bio]);

  useEffect(() => {
    const fetchDefaults = async () => {
      try {
        const res = await axios.get(BACKEND_URL + "/settings/defaultAvatars");
        setDefaultAvatars(res.data.avatars || []);
      } catch (error) {
        console.log("Failed to fetch default avatars", error);
      }
    };
    fetchDefaults();
  }, []);

  const handleGroupName = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeGroupName", {
        groupId: group._id,
        newGroupName: newGroupName,
      });
      getGroups();
      toast.success("Group name updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to update group name");
    }
    setIsGroupName(false);
  };

  const handleBio = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeGroupBio", {
        groupId: group._id,
        newBio: newBio,
      });
      getGroups();
      toast.success("Group description updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to update group description");
    }
    setIsBio(false);
  };

  const handleSelectGroupAvatar = async (imageUrl) => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeGroupProfileImage", {
        imageUrl,
        groupId: group._id,
      });
      getGroups();
      toast.success("Group avatar updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to update group avatar");
    }
  };

  const handleUploadGroupAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const imageData = new FormData();
      imageData.append("file", file);
      imageData.append("upload_preset", "MyImages");
      imageData.append("cloud_name", "dqxfpedkq");

      const data = await axios.post(
        "https://api.cloudinary.com/v1_1/dqxfpedkq/image/upload",
        imageData
      );

      const imageUrl = data.data.secure_url;

      await axios.patch(BACKEND_URL + "/settings/changeGroupProfileImage", {
        imageUrl,
        groupId: group._id,
      });

      getGroups();
      toast.success("Group avatar updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to upload group avatar");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-y-4 overflow-y-auto hide-scrollbar h-full py-2">
      {/* Group details edit */}
      <div>
        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider px-1 mb-1.5">
          Edit group details
        </p>
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color py-0 gap-0 shadow-xs overflow-hidden divide-y divide-border-subtle">
          {/* Group name */}
          <div className="p-3.5 flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-text-muted">Group name</Label>
            <div className="flex items-center gap-2">
              <Input
                disabled={!isGroupName}
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleGroupName();
                  if (e.key === "Escape") {
                    setNewGroupName(group.groupName);
                    setIsGroupName(false);
                  }
                }}
                className={`flex-1 h-10 rounded-xl px-3 text-sm transition-colors ${
                  isGroupName
                    ? "border-primary bg-surface ring-2 ring-primary-subtle"
                    : "border-transparent bg-input-bg text-text-base shadow-none disabled:opacity-100"
                }`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => (isGroupName ? handleGroupName() : setIsGroupName(true))}
                className="h-9 w-9 rounded-full bg-primary-light hover:bg-primary-subtle text-primary shrink-0 cursor-pointer"
                title={isGroupName ? "Save group name" : "Edit group name"}
              >
                {isGroupName ? <MdDone size={18} /> : <MdOutlineEdit size={16} />}
              </Button>
            </div>
          </div>

          {/* Description */}
          <div className="p-3.5 flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-text-muted">Description</Label>
            <div className="flex items-center gap-2">
              <Input
                disabled={!isBio}
                type="text"
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleBio();
                  if (e.key === "Escape") {
                    setNewBio(group.bio);
                    setIsBio(false);
                  }
                }}
                className={`flex-1 h-10 rounded-xl px-3 text-sm transition-colors ${
                  isBio
                    ? "border-primary bg-surface ring-2 ring-primary-subtle"
                    : "border-transparent bg-input-bg text-text-base shadow-none disabled:opacity-100"
                }`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => (isBio ? handleBio() : setIsBio(true))}
                className="h-9 w-9 rounded-full bg-primary-light hover:bg-primary-subtle text-primary shrink-0 cursor-pointer"
                title={isBio ? "Save description" : "Edit description"}
              >
                {isBio ? <MdDone size={18} /> : <MdOutlineEdit size={16} />}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Choose Group Avatar */}
      <div className="pb-2">
        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider px-1 mb-1.5">
          Choose Group Avatar
        </p>
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 shadow-xs">
          <div className="flex flex-wrap gap-3 items-center">
            {/* Blank Initial Avatar */}
            <button
              type="button"
              onClick={() => handleSelectGroupAvatar("")}
              title="Blank Initial Avatar"
              className={`relative h-12 w-12 flex items-center justify-center border-2 transition cursor-pointer ${avatarShapeClass} ${
                !group?.profileImage
                  ? "border-primary ring-2 ring-primary-subtle bg-primary-light text-primary font-bold"
                  : "border-border-color bg-surface-2 hover:scale-105 text-text-muted"
              }`}
            >
              <span className="text-sm font-semibold">
                {group?.groupName?.trim()
                  ? group.groupName.trim()[0].toUpperCase()
                  : "G"}
              </span>
            </button>

            {/* Default Avatars */}
            {defaultAvatars.map((av) => (
              <button
                key={av._id}
                type="button"
                onClick={() => handleSelectGroupAvatar(av.url)}
                className={`relative h-12 w-12 overflow-hidden border-2 transition cursor-pointer ${avatarShapeClass} ${
                  group?.profileImage === av.url
                    ? "border-primary ring-2 ring-primary-subtle scale-105"
                    : "border-border-color hover:scale-105"
                }`}
              >
                <img
                  src={av.url}
                  alt="Default Avatar"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}

            {/* Upload Custom Image */}
            <label
              className={`h-12 w-12 border-2 border-dashed border-text-dim hover:border-primary flex items-center justify-center cursor-pointer hover:scale-105 transition ${avatarShapeClass}`}
              title="Upload custom avatar"
            >
              {uploading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-primary"></div>
              ) : (
                <span className="text-lg text-text-muted hover:text-primary font-semibold">
                  +
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadGroupAvatar}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </Card>
      </div>
    </div>
  );
};
