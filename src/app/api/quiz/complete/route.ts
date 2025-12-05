import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { answers } = await req.json();

  let path = "general";
  let summary: string[] = [];

  const service = answers.serviceType;
  const guests = answers.guests;
  const date = answers.date;
  const budget = answers.budget;
  const diet = answers.diet;
  const occasion = answers.occasion;

  if (service === "Custom cake for a special occasion") {
    path = "custom_cake";
    summary.push("A custom cake designed for your celebration.");
  }

  if (service === "Dessert table for an event") {
    path = "dessert_table";
    summary.push("A curated dessert table tailored to your event theme.");
  }

  if (service === "Catering trays for pickup") {
    path = "catering_trays";
    summary.push("Catering trays prepared for pickup on your selected date.");
  }

  if (service === "Wholesale or resale partnership") {
    path = "wholesale";
    summary.push("A wholesale partnership providing fresh bakery items.");
  }

  summary.push(`Occasion: ${occasion}.`);
  summary.push(`Estimated guests: ${guests}.`);
  summary.push(`Preferred date: ${date}.`);
  summary.push(`Budget range: ${budget}.`);
  summary.push(`Dietary preferences: ${diet}.`);

  return NextResponse.json({ path, summary });
}
