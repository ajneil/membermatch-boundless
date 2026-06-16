// Fictional, mock benefits catalogue for MemberMatch AI.
// Not real Boundless data — generic, illustrative content only.
// This file is the grounding source of truth: the AI may only recommend
// benefits whose `id` appears here, and display title/category are taken
// from here, never from the model.

export type BenefitCategory =
  | "Days out"
  | "Travel"
  | "Food and drink"
  | "Wellbeing"
  | "Community"
  | "Motoring"
  | "Family"
  | "Culture";

export type Benefit = {
  id: string;
  title: string;
  category: BenefitCategory;
  description: string;
  audience: string[];
  tags: string[];
};

export const catalogue: Benefit[] = [
  {
    id: "theme-park-passes",
    title: "Discounted Theme Park & Attraction Passes",
    category: "Days out",
    description:
      "Reduced-price entry to major theme parks, zoos, and family attractions across the UK, with savings on multi-day and group tickets.",
    audience: ["families", "working members", "grandparents"],
    tags: ["family", "days out", "children", "grandchildren", "discount", "weekend"],
  },
  {
    id: "heritage-garden-membership",
    title: "Heritage & Garden Annual Pass",
    category: "Days out",
    description:
      "Year-round access to historic houses, castles, and landscaped gardens, ideal for relaxed days out and repeat visits close to home.",
    audience: ["retired members", "couples", "history lovers"],
    tags: ["days out", "outdoors", "heritage", "gardens", "retired", "local"],
  },
  {
    id: "uk-rail-discount-card",
    title: "UK Rail Discount Card",
    category: "Travel",
    description:
      "A third off most off-peak rail fares across Great Britain, useful for day trips, visiting family, and leisure travel.",
    audience: ["working members", "retired members", "commuters"],
    tags: ["travel", "rail", "discount", "days out", "national"],
  },
  {
    id: "holiday-cottage-breaks",
    title: "Self-Catering Holiday Cottage Breaks",
    category: "Travel",
    description:
      "Member rates on self-catering cottages and lodges in coastal and countryside locations, including short midweek breaks.",
    audience: ["families", "retired members", "couples"],
    tags: ["travel", "holiday", "uk breaks", "family", "coast", "countryside"],
  },
  {
    id: "airport-parking-lounges",
    title: "Airport Parking & Lounge Savings",
    category: "Travel",
    description:
      "Reduced rates on pre-booked airport parking and lounge access at major UK airports for smoother departures.",
    audience: ["working members", "frequent travellers"],
    tags: ["travel", "airport", "discount", "holiday"],
  },
  {
    id: "restaurant-dining-card",
    title: "Restaurant Dining Discount Scheme",
    category: "Food and drink",
    description:
      "Up to 25% off the food bill at thousands of participating restaurants nationwide, including family-friendly chains and independents.",
    audience: ["working members", "families", "retired members"],
    tags: ["food", "dining", "discount", "eating out", "local", "everyday"],
  },
  {
    id: "meal-kit-subscription",
    title: "Recipe Box & Meal Kit Offers",
    category: "Food and drink",
    description:
      "Introductory discounts and ongoing savings on home-delivered recipe boxes, supporting easy weeknight cooking.",
    audience: ["working members", "families", "busy households"],
    tags: ["food", "delivery", "home cooking", "discount", "everyday"],
  },
  {
    id: "gym-leisure-membership",
    title: "Discounted Gym & Leisure Membership",
    category: "Wellbeing",
    description:
      "Flexible, reduced-cost access to a national network of gyms, pools, and leisure centres with no long lock-in.",
    audience: ["working members", "retired members", "wellbeing-focused"],
    tags: ["wellbeing", "fitness", "health", "swimming", "discount", "local"],
  },
  {
    id: "mindfulness-app-subscription",
    title: "Mindfulness & Sleep App Subscription",
    category: "Wellbeing",
    description:
      "Free or heavily discounted premium access to a leading mindfulness, meditation, and sleep app for everyday wellbeing.",
    audience: ["working members", "shift workers", "NHS staff"],
    tags: ["wellbeing", "mental health", "mindfulness", "sleep", "stress", "app"],
  },
  {
    id: "local-social-groups",
    title: "Local Member Social Groups",
    category: "Community",
    description:
      "Regular, low-cost in-person meetups, coffee mornings, and interest groups organised by members in towns across the country.",
    audience: ["retired members", "newly relocated members", "those seeking company"],
    tags: ["community", "social", "local", "retired", "friendship", "groups", "in person"],
  },
  {
    id: "volunteering-network",
    title: "Member Volunteering Network",
    category: "Community",
    description:
      "Connects members with local volunteering opportunities, from befriending schemes to community events and conservation days.",
    audience: ["retired members", "civil service members", "community-minded"],
    tags: ["community", "volunteering", "social", "purpose", "local", "retired"],
  },
  {
    id: "breakdown-cover",
    title: "Vehicle Breakdown Cover",
    category: "Motoring",
    description:
      "Member-rate UK breakdown cover including roadside assistance and recovery, with options for home start and onward travel.",
    audience: ["working members", "retired members", "drivers"],
    tags: ["motoring", "car", "breakdown", "insurance", "travel", "everyday"],
  },
  {
    id: "tyre-servicing-discounts",
    title: "Car Servicing & Tyre Discounts",
    category: "Motoring",
    description:
      "Savings on MOTs, servicing, and tyres at a national network of garages and fast-fit centres.",
    audience: ["working members", "retired members", "drivers"],
    tags: ["motoring", "car", "servicing", "tyres", "discount", "maintenance"],
  },
  {
    id: "soft-play-family-passes",
    title: "Soft Play & Family Activity Passes",
    category: "Family",
    description:
      "Discounted entry to soft play centres, indoor activity venues, and school-holiday family days suitable for young children.",
    audience: ["families", "grandparents", "parents of young children"],
    tags: ["family", "children", "grandchildren", "days out", "indoor", "school holidays", "affordable"],
  },
  {
    id: "theatre-cinema-tickets",
    title: "Theatre & Cinema Ticket Offers",
    category: "Culture",
    description:
      "Reduced-price cinema tickets and member rates on West End and touring theatre productions, including matinee deals.",
    audience: ["working members", "retired members", "couples", "culture lovers"],
    tags: ["culture", "theatre", "cinema", "entertainment", "days out", "discount"],
  },
];

const benefitsById = new Map(catalogue.map((benefit) => [benefit.id, benefit]));

export function getBenefitById(id: string): Benefit | undefined {
  return benefitsById.get(id);
}

export const catalogueIds: string[] = catalogue.map((benefit) => benefit.id);
