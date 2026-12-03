import mongoose from "mongoose";

const groupSchema = new mongoose.Schema(
  {
    groupName: {
      type: String,
      required: true,
    },

    superAdminId: {
      type: String,
      required: true,
    },

    adminId: {
      type: [String],
    },

    members: {
      type: [String],
      required: true,
    },

    bio: {
      type: String,
      default: "Welcome to Zynk group :)",
    },
    profileImage: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

const Group = mongoose.model("Group", groupSchema);

export default Group;
