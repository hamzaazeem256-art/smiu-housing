const { mongoose } = require("../config/db");

const flatSchema = new mongoose.Schema(
  {
    flat_number: { type: String, required: true, unique: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ["1-room", "2-rooms", "3-rooms", "4-rooms", "5-rooms"],
    },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Flat", flatSchema);
