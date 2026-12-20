// The menu. Prices are in pesos. `image` is a file in /public/products
// (null shows a placeholder until a real photo is added).
export type Product = {
  id: string;
  name: string;
  size: string;
  price: number;
  image: string | null;
  note?: string;
};

export type Category = {
  id: string;
  name: string;
  blurb?: string;
  products: Product[];
};

export const MENU: Category[] = [
  {
    id: "banana-loaf",
    name: "Banana Loaf",
    products: [
      { id: "banana-foil", name: "Banana Loaf", size: "Aluminum foil (670ml)", price: 160, image: "/products/banana-loaf.jpg" },
      { id: "banana-sugarcane", name: "Banana Loaf", size: "Sugarcane loaf pan", price: 320, image: "/products/banana-loaf.jpg" },
      { id: "banana-party", name: "Banana Loaf", size: "Party tray (30x24x7cm)", price: 900, image: "/products/banana-loaf.jpg" },
    ],
  },
  {
    id: "chocomoist",
    name: "Chocomoist",
    products: [
      { id: "choco-tray", name: "Chocomoist", size: "Aluminum tray (1000ml)", price: 330, image: null },
      { id: "choco-tin", name: "Chocomoist", size: "Tin can (6x2)", price: 350, image: null },
      { id: "choco-party", name: "Chocomoist", size: "Party tray (30x24x7cm)", price: 850, image: null },
    ],
  },
  {
    id: "cloud-cake",
    name: "Cloud Cake",
    products: [
      { id: "cloud-bento", name: "Cloud Cake", size: "Bento size", price: 250, image: "/products/cloud-cake.jpg" },
    ],
  },
  {
    id: "crinkles",
    name: "Choco Crinkles",
    products: [
      { id: "crinkles-7", name: "Choco Crinkles", size: "40g each, 7 pcs", price: 150, image: "/products/choco-crinkles.jpg" },
    ],
  },
  {
    id: "ensaymada",
    name: "Ensaymada",
    blurb: "Freshly made to order",
    products: [
      { id: "ens-cheesy-4", name: "Cheesy Classic", size: "Box of 4", price: 180, image: "/products/ensaymada-cheesy.jpg" },
      { id: "ens-cheesy-8", name: "Cheesy Classic", size: "Box of 8", price: 330, image: "/products/ensaymada-cheesy.jpg" },
      {
        id: "ens-sarap-4", name: "Sarap 4", size: "Box of 4", price: 230, image: "/products/ensaymada-sarap.jpg",
        note: "Ube-lieve it!, Biscoff Bliss, Choco Cremeux, Cheesy Classic",
      },
      {
        id: "ens-perfect-4", name: "The Perfect 4", size: "Box of 4", price: 210, image: "/products/ensaymada-perfect.jpg",
        note: "Oreo Dream, Salted Gold, Caramel Drizzle, Nutty Crunch",
      },
      // NOTE: the Facebook Ensaymada post says Ultimate 8 for 430; the main menu poster says Ultimate 9 for 475.
      // Using the Facebook post until the shop confirms which one is current.
      {
        id: "ens-ultimate-8", name: "Ultimate 8", size: "All flavors", price: 430, image: "/products/ensaymada-ultimate.jpg",
        note: "One of each of the 8 flavors",
      },
    ],
  },
];

export const PRODUCTS: Product[] = MENU.flatMap((c) => c.products);

export function findProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function peso(n: number): string {
  return "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
