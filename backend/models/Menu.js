const { Schema, model } = require("mongoose");
module.exports = model("Menu", new Schema({
  name: { type: String, required: true, maxlength: 80 },
  description: { type: String, required: true, maxlength: 200 },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true },
  image: { type: String, required: true },
  signature: { type: Boolean, default: false },
}, { timestamps: true }));
