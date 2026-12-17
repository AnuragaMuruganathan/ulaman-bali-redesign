export const SITE = "https://ulamanbali.com";
export const BOOK = "https://reserveonline.id/s/69C5F89";
export const WHATSAPP = "6281238580063";
export const DIRECTIONS =
  "https://www.google.com/maps/dir//Ulaman+Road,+Buwit,+Kediri,+Tabanan+Regency,+Bali+82121";

export const nav = [
  ["Villas", "villas"],
  ["Packages", "packages"],
  ["Spa", "spa"],
  ["Retreats", "retreats"],
  ["Weddings", "weddings"],
  ["Dine", "dine"],
  ["Map", "map"],
] as const;

export type Villa = { name: string; slug: string; text: string; a: string; b: string; altA: string; altB: string };
export const villas: Villa[] = [
  { name: "Grand Jewel", slug: "grand-jewel-private-pool-villa", a: "gjewel", b: "gjewelb", text: "Intimate eco-luxury for longer stays with a loved one, set against jungle or ricefield views.", altA: "Cocoon-shaped bamboo villa with a private pool beside the rice fields", altB: "Bedroom with bamboo ceiling and arched windows onto the jungle" },
  { name: "Grand Jewel Two-Bedroom", slug: "grand-jewel-2-bedroom-private-pool-villa", a: "gjewel2", b: "gjewel2b", text: "Share memorable moments with friends or family, with sweeping views of rice fields or jungle.", altA: "Spiral bamboo staircase rising to an open-air lounge", altB: "Bedroom with handcrafted bamboo interior" },
  { name: "Jewel", slug: "jewel-private-pool-villa", a: "jewel", b: "jewelb", text: "A private pool, a waterfall feature and a bamboo roof that opens like a petal.", altA: "Round-roofed bamboo villa seen from above with a private pool", altB: "Bedroom beneath a floral bamboo ceiling with rammed earth walls" },
  { name: "Avatar Tree House", slug: "avatar-tree-house", a: "avatar", b: "avatarb", text: "An Avatar-inspired sky villa with 180° views.", altA: "Tree house villa above the palms at dusk", altB: "Inside the sky villa, a bed beneath bamboo arches" },
  { name: "Floating Lake", slug: "floating-lake", a: "lake", b: "lakeb", text: "A luxurious floating villa on Ulaman’s natural spring bio-filtered lake.", altA: "Bamboo villa standing over the spring-fed lake", altB: "Lake villa bedroom with warm wood and rammed earth" },
  { name: "Cocoon", slug: "cocoon-villa", a: "cocoon", b: "cocoonb", text: "An unparalleled blend of exotic elegance and coziness.", altA: "Cocoon villa’s curved bamboo shell among the trees", altB: "Wide bedroom under the curved cocoon ceiling" },
  { name: "Grand Lagoon", slug: "grand-lagoon-private-pool", a: "lagoon", b: "lagoonb", text: "An exclusive riverside villa with a jungle lagoon view.", altA: "Grand Lagoon villa wrapped around its green pool", altB: "Open-air kitchen and dining table facing the lagoon" },
  { name: "Jungle Garden", slug: "jungle-garden-pool", a: "jungle", b: "jungleb", text: "An ultimate private pool retreat at Ulaman.", altA: "Private pool surrounded by tropical garden", altB: "One-bedroom villa with a white-dressed bed" },
  { name: "Ulin Poolside", slug: "ulin-poolside", a: "ulin", b: "ulinb", text: "A luxurious jungle ground-floor oasis with direct access to the infinity pool.", altA: "Round carved wooden door beside the infinity pool", altB: "Villa interior with starburst wooden floor and porthole window" },
];

export const packages = [
  { name: "Ultimate Ulaman Experience", days: 8, nights: 7, img: "p1", alt: "Ulaman’s roofs at golden hour from above" },
  { name: "Healing Mind, Body & Soul", days: 8, nights: 7, img: "p2", alt: "Hands resting during a reiki healing session" },
  { name: "Healing Mind, Body & Soul", days: 6, nights: 5, img: "p3", alt: "Guest receiving a head treatment" },
  { name: "Healing Mind, Body & Soul", days: 4, nights: 3, img: "p4", alt: "Guest holding a coconut in quiet light" },
  { name: "The Avatar Experience", days: 3, nights: 2, img: "p5", alt: "Avatar Tree House among palms" },
  { name: "The Ultimate Honeymoon", days: 3, nights: 2, img: "p6", alt: "Rose-petal pool seen from above" },
];

export const groups = ["Stay", "Wellness", "Dine", "Gather"] as const;
export type Group = (typeof groups)[number];
/* [label, left %, top %, group]: positions from the resort's own interactive map */
export const places: [string, number, number, Group][] = [
  ["Cocoon Villa", 63, 38, "Stay"],
  ["Tennis Court", 56, 8, "Wellness"],
  ["Gym", 53, 17, "Wellness"],
  ["Mandala Shala", 64, 53, "Gather"],
  ["Bamboo Waterfalls Deck", 52, 22, "Dine"],
  ["Natural Spring Bio-Filtered Lake", 33, 22, "Wellness"],
  ["Ulaman Wine Cave", 44, 35, "Dine"],
  ["Jewel Villa", 38, 54, "Stay"],
  ["Grand Jewel Villa", 32, 39, "Stay"],
  ["Grand Lagoon Villa", 10, 25, "Stay"],
  ["Waterfall Spa", 47, 33, "Wellness"],
  ["Cliffside Chapel", 40, 34, "Gather"],
  ["Avatar Tree House", 14, 17, "Stay"],
  ["Ulaman Meeting Hall", 52, 27, "Gather"],
  ["Riverside Spa", 48, 25, "Wellness"],
  ["Waterfall Infinity Pool", 65, 57, "Wellness"],
  ["E.A.R.T.H. Restaurant", 41, 38, "Dine"],
  ["E.A.R.T.H. Lounge Pool", 71, 46, "Dine"],
  ["Jungle Garden Villa", 36, 75, "Stay"],
  ["Cliffside Yoga Shala", 65, 12, "Gather"],
  ["Floating Lake Villa", 25, 21, "Stay"],
];
