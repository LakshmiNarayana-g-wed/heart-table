import mandi from "@/assets/food-mandi.png";
import kebab from "@/assets/food-kebab.png";
import hummus from "@/assets/food-hummus.png";
import kunafa from "@/assets/food-kunafa.png";
import naan from "@/assets/food-naan.png";
import shank from "@/assets/food-shank.png";
import chicken from "@/assets/food-chicken.png";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  signature?: boolean;
};

export const CATEGORIES = ["Mandi", "Kebabs", "Starters", "Breads", "Desserts"] as const;
export type Category = (typeof CATEGORIES)[number];

export const MENU: MenuItem[] = [
  {
    id: "m1",
    name: "Smoked Lamb Mandi",
    description: "8-hour pit-roasted lamb over aromatic basmati with saffron threads.",
    price: 24.5,
    category: "Mandi",
    image: mandi,
    signature: true,
  },
  {
    id: "m2",
    name: "Bone-in Lamb Shank",
    description: "Ultra-tender shank served with garlic toum and spicy sahawiq.",
    price: 29.0,
    category: "Mandi",
    image: shank,
  },
  {
    id: "k1",
    name: "Kandhari Lahm Kebabs",
    description: "Char-grilled minced lamb, pomegranate reduction, sumac.",
    price: 18.2,
    category: "Kebabs",
    image: kebab,
    signature: true,
  },
  {
    id: "k2",
    name: "Onyx Garlic Chicken",
    description: "Double-charred chicken thigh, black garlic emulsion, pickles.",
    price: 16.5,
    category: "Kebabs",
    image: chicken,
  },
  {
    id: "s1",
    name: "Charred Hummus & Burnt Butter",
    description: "Smooth chickpea purée, brown butter, toasted pine nuts.",
    price: 8.5,
    category: "Starters",
    image: hummus,
  },
  {
    id: "b1",
    name: "Clay-Oven Butter Naan",
    description: "Fresh from the tandoor, brushed with hand-churned ghee.",
    price: 4.75,
    category: "Breads",
    image: naan,
  },
  {
    id: "d1",
    name: "Kunafa with Honey Drizzle",
    description: "Crispy kataifi pastry, melting cheese center, rose water syrup.",
    price: 12.0,
    category: "Desserts",
    image: kunafa,
    signature: true,
  },
];
