type AwcCloud = {
  cover?: string;
  base?: number;
};

type AwcMetar = {
  icaoId?: string;
  obsTime?: string | number;
  rawOb?: string;
  wxString?: string;
  clouds?: AwcCloud[];
  visib?: string | number;
  wspd?: number;
  wdir?: number;
  fltcat?: string;
  temp?: number;
};

function visibilityMiles(value: string | number | undefined): number {
  if (typeof value === "number") return value;
  if (!value) return 10;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 10;
}

function observationTime(value: string | number | undefined): string {
  if (typeof value === "number") {
    return new Date(value * 1000).toISOString();
  }
  if (typeof value === "string" && value.length > 0) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

export const revalidate = 3600;

export async function GET() {
  try {
    const url =
      "https://aviationweather.gov/api/data/metar?ids=KSDF&format=json&hours=3";

    const response = await fetch(url, {
      next: { revalidate: 3600 },
      headers: {
        "User-Agent": "ConnorStonecash.com METAR weather display",
      },
    });

    if (!response.ok) {
      return Response.json(
        { error: "Aviation Weather Center request failed" },
        { status: 502 },
      );
    }

    const reports = (await response.json()) as AwcMetar[];
    const metar = Array.isArray(reports)
      ? reports.find((report) => report.icaoId === "KSDF") ?? reports[0]
      : undefined;

    if (!metar) {
      return Response.json(
        { error: "No recent KSDF METAR is available" },
        { status: 503 },
      );
    }

    const cloudCover = (metar.clouds ?? []).reduce((highest, cloud) => {
      const cover = (cloud.cover ?? "").toUpperCase();
      const percent =
        cover === "OVC" ? 100 :
        cover === "BKN" ? 75 :
        cover === "SCT" ? 50 :
        cover === "FEW" ? 25 :
        cover === "VV" ? 100 : 0;
      return Math.max(highest, percent);
    }, 0);

    const weatherText = `${metar.wxString ?? ""} ${metar.rawOb ?? ""}`.toUpperCase();
    const visibility = visibilityMiles(metar.visib);
    const flightCategory = (metar.fltcat ?? "").toUpperCase();

    let condition:
      | "clear"
      | "cloudy"
      | "rain"
      | "storm"
      | "snow"
      | "fog" = "clear";

    if (/\bTS\b/.test(weatherText)) {
      condition = "storm";
    } else if (/\b(SN|SG|PL|IC)\b/.test(weatherText)) {
      condition = "snow";
    } else if (/\b(RA|DZ)\b/.test(weatherText)) {
      condition = "rain";
    } else if (/\b(FG|BR|HZ|FU|VA)\b/.test(weatherText) || visibility < 3) {
      condition = "fog";
    } else if (cloudCover >= 20 || flightCategory === "MVFR" || flightCategory === "IFR" || flightCategory === "LIFR") {
      condition = "cloudy";
    }

    return Response.json({
      condition,
      cloudCover,
      windSpeed: metar.wspd ?? 0,
      windDirection: metar.wdir ?? 0,
      visibility,
      flightCategory: flightCategory || "UNKNOWN",
      rawOb: metar.rawOb ?? "",
      observedAt: observationTime(metar.obsTime),
      temperatureC: typeof metar.temp === "number" ? metar.temp : null,
      source: "Aviation Weather Center / NOAA National Weather Service",
    });
  } catch (error) {
    console.error("KSDF METAR route error:", error);
    return Response.json(
      { error: "Unable to retrieve KSDF METAR" },
      { status: 500 },
    );
  }
}
