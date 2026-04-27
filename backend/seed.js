require("dotenv").config();
const mongoose = require("mongoose");
const Menu = require("./models/Menu");

const data = [
  { name: "Smoked Lamb Mandi", description: "8-hour pit-roasted lamb over aromatic basmati with saffron threads.", price: 24.5, category: "Mandi", image: "https://picsum.photos/seed/mandi1/800/1000", signature: true },
  { name: "Bone-in Lamb Shank", description: "Ultra-tender shank served with garlic toum and spicy sahawiq.", price: 29, category: "Mandi", image: "https://picsum.photos/seed/shank/800/1000" },
  { name: "Kandhari Lahm Kebabs", description: "Char-grilled minced lamb, pomegranate reduction, sumac.", price: 18.2, category: "Kebabs", image: "https://picsum.photos/seed/kebab1/800/1000", signature: true },
  { name: "Onyx Garlic Chicken", description: "Double-charred chicken thigh, black garlic emulsion, pickles.", price: 16.5, category: "Kebabs", image: "https://picsum.photos/seed/kebab2/800/1000" },
  { name: "Charred Hummus & Burnt Butter", description: "Smooth chickpea purée, brown butter, toasted pine nuts.", price: 8.5, category: "Starters", image: "https://picsum.photos/seed/hummus/800/1000" },
  { name: "Clay-Oven Butter Naan", description: "Fresh from the tandoor, brushed with hand-churned ghee.", price: 4.75, category: "Breads", image: "https://picsum.photos/seed/naan/800/1000" },
  { name: "Kunafa with Honey Drizzle", description: "Crispy kataifi pastry, melting cheese center, rose water syrup.", price: 12, category: "Desserts", image: "https://picsum.photos/seed/kunafa/800/1000", signature: true },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Menu.deleteMany({});
  await Menu.insertMany(data);
  console.log(`Seeded ${data.length} menu items.`);
  await mongoose.disconnect();
})();
