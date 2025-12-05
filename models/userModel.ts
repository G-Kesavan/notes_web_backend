import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: String,
  email: { type: String, unique: true },
  password: String,
  createdOn: { type: Date, default: Date.now },
});

export default mongoose.models.User || mongoose.model("User", userSchema);