const { Schema, model } = require("mongoose");
module.exports = model("Order", new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  items: [{
    menu: { type: Schema.Types.ObjectId, ref: "Menu", required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  }],
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["Preparing", "Out for delivery", "Delivered"], default: "Preparing" },
}, { timestamps: true }));
