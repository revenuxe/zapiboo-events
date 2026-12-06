import { familyServices } from "./family-service-catalog";
const specialties = [
  [
    "balloon-decoration",
    "Balloon Decoration",
    0,
    ["Balloon arches", "Balloon garlands", "Balloon bouquets", "Balloon backdrops"],
  ],
  [
    "birthday-decoration-at-home",
    "Birthday Decoration at Home",
    0,
    [
      "Living room setups",
      "Compact backdrops",
      "Balloon garlands",
      "Personalised birthday corners",
    ],
  ],
  [
    "first-birthday-decoration",
    "First Birthday Decoration",
    3,
    ["First birthday backdrops", "Milestone displays", "Theme decorations", "Cake table styling"],
  ],
  [
    "room-decoration",
    "Room Decoration",
    0,
    [
      "Birthday room decorations",
      "Balloon room setups",
      "Romantic room decor",
      "Surprise room styling",
    ],
  ],
  [
    "romantic-decoration",
    "Romantic Decoration",
    2,
    ["Romantic room decorations", "Anniversary backdrops", "Floral styling", "Surprise setups"],
  ],
  [
    "proposal-decoration",
    "Marriage Proposal Decoration",
    4,
    [
      "Proposal backdrops",
      "Rooftop proposal setups",
      "Floral proposal styling",
      "Private proposal settings",
    ],
  ],
  [
    "baby-welcome-decoration",
    "Baby Welcome Decoration",
    3,
    [
      "Welcome home backdrops",
      "Pastel balloon decor",
      "Personalised name displays",
      "Entrance decorations",
    ],
  ],
  [
    "naming-ceremony-decoration",
    "Naming Ceremony Decoration",
    3,
    ["Naming ceremony backdrops", "Cradle styling", "Floral decor", "Name displays"],
  ],
  [
    "theme-birthday-decoration",
    "Theme Birthday Decoration",
    1,
    ["Jungle theme", "Unicorn theme", "Space theme", "Dinosaur theme"],
  ],
  [
    "engagement-decoration",
    "Engagement Decoration",
    5,
    ["Engagement backdrops", "Floral stages", "Entrance decor", "Ring ceremony styling"],
  ],
  [
    "office-inauguration-decoration",
    "Office Inauguration Decoration",
    6,
    ["Entrance balloon decor", "Ribbon cutting setups", "Floral decor", "Brand colour styling"],
  ],
  [
    "surprise-planners",
    "Surprise Planners",
    4,
    [
      "Birthday surprises",
      "Anniversary surprises",
      "Proposal surprises",
      "Gift delivery enquiries",
    ],
  ],
  [
    "event-decoration",
    "Event Decoration",
    5,
    ["Birthday events", "Traditional celebrations", "Corporate events", "Family milestones"],
  ],
] as const;
export const celebrationPages = [
  ...familyServices,
  ...specialties.map(([id, name, index, types]) => ({
    ...familyServices[index],
    id,
    image_url: `/services/celebrations/specialties/${id}.webp`,
    name,
    types,
    description:
      "Plan " +
      name.toLowerCase() +
      " in Bangalore with a setup tailored to your occasion. Explore " +
      types.join(", ").toLowerCase() +
      ". Share your date, venue and budget for availability and a quote.",
  })),
];
