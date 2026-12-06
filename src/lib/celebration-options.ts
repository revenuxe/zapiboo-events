import { celebrationPages } from "./celebration-pages";

export const optionSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function optionStory(name: string) {
  const value = name.toLowerCase();
  const stories = [
    {
      match: /balloon(?! artists)/,
      image: 0,
      label: "COLOUR & JOY",
      intro:
        "Playful arches, flowing garlands and thoughtful colour combinations, styled around your space.",
      ideas: [
        "Choose a coordinated balloon palette",
        "Discuss an arch, garland or backdrop",
        "Plan a cake-table or entrance focal point",
      ],
      details: [
        "Backdrop dimensions and wall-fixing permissions",
        "Balloon colours, finishes and personalised elements",
        "Setup time, removal and any venue restrictions",
      ],
    },
    {
      match: /terrace|garden|rooftop|poolside|cabana/,
      image: 4,
      label: "UNDER THE OPEN SKY",
      intro:
        "A beautiful open-air setting with considered lighting, styling and room for your favourite people.",
      ideas: [
        "Create a welcoming entrance or photo corner",
        "Pair soft lighting with your preferred colours",
        "Arrange seating around your celebration",
      ],
      details: [
        "Outdoor access, power and available setup space",
        "Weather arrangements and an indoor alternative",
        "Venue permissions, guest count and setup timing",
      ],
    },
    {
      match: /home|room/,
      image: 0,
      label: "YOUR SPACE, REIMAGINED",
      intro:
        "A familiar room transformed with personal details, a considered colour palette and a celebration corner.",
      ideas: [
        "Make a feature of a favourite corner",
        "Coordinate the backdrop and cake table",
        "Add a personal message or photo display",
      ],
      details: [
        "Room measurements and a photo of the space",
        "Wall-fixing rules and furniture to move",
        "Access, setup time and the surprise reveal",
      ],
    },
    {
      match: /baby|cradle|naming|first birthday|half birthday/,
      image: 3,
      label: "LITTLE MOMENTS, BIG LOVE",
      intro:
        "Soft colours, gentle styling and family-focused details to welcome a wonderful new chapter.",
      ideas: [
        "Choose a soft pastel or traditional palette",
        "Style a name display or family photo corner",
        "Plan a coordinated cake or cradle backdrop",
      ],
      details: [
        "Baby’s name, occasion and preferred colours",
        "Cradle or stage dimensions and family seating",
        "A comfortable setup schedule for the family",
      ],
    },
    {
      match: /anniversary|romantic|proposal|staycation/,
      image: 2,
      label: "A MOMENT FOR TWO",
      intro:
        "A thoughtful setting that tells your story, from intimate details to a carefully timed surprise.",
      ideas: [
        "Choose a romantic colour and floral palette",
        "Add meaningful photographs or a message",
        "Plan the reveal around your special moment",
      ],
      details: [
        "Venue rules and privacy preferences",
        "Flower choices, candles and lighting permissions",
        "Reveal time, access and any special requests",
      ],
    },
    {
      match: /gift|hamper|bouquet|chocolate|cake/,
      image: 7,
      label: "THOUGHTFULLY CHOSEN",
      intro:
        "A personal gesture built around their favourites, with presentation that makes the moment feel special.",
      ideas: [
        "Share their favourite colours and flavours",
        "Choose a personal note or message",
        "Coordinate gifting with the celebration",
      ],
      details: [
        "Recipient details and preferred delivery window",
        "Personalisation, flavours and dietary requirements",
        "Product choices, final contents and delivery charges",
      ],
    },
    {
      match: /dinner|dining|catering|theatre/,
      image: 4,
      label: "MAKE TIME TOGETHER",
      intro:
        "An experience shaped around your company, preferred setting and the little details that matter.",
      ideas: [
        "Choose an intimate or group setting",
        "Discuss food and ambience preferences",
        "Add a personal touch to the occasion",
      ],
      details: [
        "Date, guest count and venue availability",
        "Menu, dietary needs and experience duration",
        "Decor inclusions, access rules and final charges",
      ],
    },
    {
      match: /jungle|unicorn|princess|superhero|space theme|dinosaur|carnival|theme/,
      image: 1,
      label: "A WORLD OF THEIR OWN",
      intro:
        "A favourite theme brought together through playful colours, a coordinated backdrop and imaginative details.",
      ideas: [
        "Pick a theme and a few favourite colours",
        "Coordinate the backdrop and cake display",
        "Discuss matching activities and return gifts",
      ],
      details: [
        "Theme references and any personalisation",
        "Venue measurements, guest ages and guest count",
        "Props, entertainment and items included in the quote",
      ],
    },
    {
      match: /corporate|office|store|launch|exhibition|annual|employee/,
      image: 6,
      label: "MOMENTS THAT CONNECT",
      intro:
        "A considered celebration for your team or brand, with styling that feels right for the occasion.",
      ideas: [
        "Coordinate decor with your brand colours",
        "Create an entrance or presentation focal point",
        "Plan a welcoming experience for your guests",
      ],
      details: [
        "Brand guidelines, artwork and venue permissions",
        "Guest count, event schedule and setup access",
        "Production requirements and itemised inclusions",
      ],
    },
    {
      match:
        /wedding|mandap|reception|floral|traditional|puja|haldi|mehendi|sangeet|festival|engagement|housewarming/,
      image: 9,
      label: "ROOTED IN YOUR STORY",
      intro:
        "Beautiful ceremonial details, thoughtful floral styling and a setting that honours your traditions.",
      ideas: [
        "Share your ceremony and floral preferences",
        "Coordinate the stage, entrance and seating",
        "Bring your preferred traditions into the styling",
      ],
      details: [
        "Ceremony schedule and venue dimensions",
        "Flower selections, stage design and setup permissions",
        "Family requirements, access and dismantling time",
      ],
    },
    {
      match: /photo|video/,
      image: 8,
      label: "MEMORIES TO KEEP",
      intro:
        "Capture your celebration’s big moments and the quiet details you will want to remember.",
      ideas: [
        "Share the moments you most want captured",
        "Discuss candid and posed coverage",
        "Coordinate the shoot with your event schedule",
      ],
      details: [
        "Coverage duration, venue and event timings",
        "Deliverables, editing and delivery schedule",
        "Usage permissions and any additional charges",
      ],
    },
    {
      match: /./,
      image: 8,
      label: "BRING ON THE CELEBRATION",
      intro:
        "A little extra personality for your event, planned around your guests, space and celebration style.",
      ideas: [
        "Choose an activity suited to your guests",
        "Coordinate the experience with your theme",
        "Plan a comfortable space for everyone to join",
      ],
      details: [
        "Guest ages, group size and activity duration",
        "Space, sound, power and equipment requirements",
        "Artist availability, inclusions and event timing",
      ],
    },
  ];
  return stories.find((story) => story.match.test(value))!;
}

export const celebrationOptions = [
  ...new Map(
    celebrationPages
      .flatMap((category) =>
        category.types.map(
          (name) =>
            [
              optionSlug(name),
              { name, slug: optionSlug(name), category, story: optionStory(name) },
            ] as const,
        ),
      )
      .reverse(),
  ).values(),
].reverse();
export type CelebrationOption = (typeof celebrationOptions)[number];
export const optionPath = (option: CelebrationOption) =>
  `/bangalore/${option.category.id}/${option.slug}`;
export function getCelebrationOption(name: string) {
  return celebrationOptions.find((option) => option.slug === optionSlug(name))!;
}
export function optionImage(name: string) {
  return `/services/celebrations/options/${optionSlug(name)}.webp`;
}

export function optionThumbnail(name: string) {
  return `/services/celebrations/options/${optionSlug(name)}.thumb.webp`;
}
