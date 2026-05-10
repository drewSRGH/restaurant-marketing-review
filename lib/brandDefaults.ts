import type { Brand } from "@/lib/types";

export const defaultBrands: Array<Omit<Brand, "id" | "created_at">> = [
  {
    name: "Assembly",
    brand_voice:
      "Modern American tavern in Mason, Michigan. Confident but not cocky, simple, direct, grounded, premium-approachable. No fluff, no generic marketing language, no emojis, no hashtags unless truly necessary.",
    do_say:
      "The right way takes work. No shortcuts. No corners cut. Modern public house. Burgers, steak frites, fish and chips, cocktails. Just done right. More approachable than a chop house with the same attention to detail.",
    dont_say:
      "Avoid sounding pretentious, luxury-hotel-ish, overly clever, AI-polished, fluffy, or generic.",
    visual_style:
      "Clean, grounded, quality-focused food and tavern visuals. Should feel polished but not precious."
  },
  {
    name: "Saddleback BBQ",
    brand_voice:
      "Craveable, direct, casual, local, generous, food-first. Focus on smoked meats, catering, big portions, family meals, events, and convenience. Human and local, not corporate.",
    do_say:
      "Lead with smoke, portions, convenience, catering value, family meals, and real food details.",
    dont_say:
      "Avoid overly polished copy, fake excitement, generic BBQ cliches, and corporate restaurant language.",
    visual_style:
      "Food-forward, warm, generous, smoky, practical. Meat and sides should be clear and craveable."
  },
  {
    name: "Coach's Pub & Grill",
    brand_voice:
      "Local sports bar and pub energy. Casual, busy, fun, straightforward. Focus on burgers, pizza, drinks, patio, events, specials, sports, and regulars.",
    do_say:
      "Sound like a real local place with energy. Keep it direct, social, and easy to act on.",
    dont_say:
      "Avoid sounding like a chain restaurant, overproduced ad copy, or polished national-brand language.",
    visual_style:
      "Lively, casual, pub-forward. Food, drinks, sports, events, and patio energy should be obvious."
  },
  {
    name: "Slice by Saddleback",
    brand_voice:
      "Pizza-forward, casual, fun, simple, and direct. Focus on craveability, convenience, lunch, families, catering, and events.",
    do_say:
      "Lead with pizza, speed, families, lunch, parties, and easy ordering.",
    dont_say:
      "Avoid trying to sound too premium, too fancy, or too clever.",
    visual_style:
      "Bright, pizza-forward, casual, practical. Cheese, crust, slice detail, and ordering clarity matter."
  }
];
