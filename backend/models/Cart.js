const { Schema, model } = require("mongoose");
module.exports = model("Cart", new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  items: [{
    menu: { type: Schema.Types.ObjectId, ref: "Menu", required: true },
    qty: { type: Number, required: true, min: 1 },
  }],
}, { timestamps: true }));
