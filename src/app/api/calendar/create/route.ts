import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { title, start, end, accessToken } = await req.json();

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          summary: title,
          start: {
            dateTime: start,
          },
          end: {
            dateTime: end,
          },
        }),
      }
    );

    const data = await response.json();

    console.log("GOOGLE CALENDAR RESPONSE:", data);

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Calendar Create Error:", error);

    return NextResponse.json(
      { error: "Failed to create calendar event" },
      { status: 500 }
    );
  }
}