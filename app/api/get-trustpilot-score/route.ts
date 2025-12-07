import axios from "axios";
import { load } from "cheerio";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const mainPageResponse = await axios.get(
      "https://www.trustpilot.com/review/linkbroker.de"
    );
    const $ = load(mainPageResponse.data);

    const text = $('meta[property="og:title"]').attr("content") || "";

    const ratingMatch = text.match(/(\d+\.\d+)/);

    const rating = ratingMatch ? ratingMatch[0] : 4.5;

    return NextResponse.json(
      {
        rating: rating,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.log(error);
    return NextResponse.json(
      {
        error: "An error occurred while fetching rating.",
      },
      { status: 500 }
    );
  }
}
