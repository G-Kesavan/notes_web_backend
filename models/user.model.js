import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: { type: String },
  email: { type: String },
  password: { type: String },
  createdOn: { type: Date, default: () => new Date() },
});

export default mongoose.model("User", userSchema);
