import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const webhookUrl = "https://hook.us2.make.com/f19h5p85cqh4p5uoltgofaax1tuy3ape";

    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error forwarding lead to Make:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to submit lead" },
      { status: 500 }
    );
  }
}
