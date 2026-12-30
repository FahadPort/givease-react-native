import { useEffect, useState } from "react";

export type AppEvent = {
  id: string;
  date: string;
  month: string;
  day: string;
  title: string;
  location: string;
  organizer: string;
  category: string;
  cause: string;
  eventType: string | null;
  dateTime: string;
  venue: string;
  description: string;
  imageUrl: string | null;
};

type ApiEvent = {
  id: number;
  title?: string;
  description?: string;
  img_path?: string | null;
  date?: string;
  time?: string;
  amount?: string;
  category?: string;
  event_category?: string;
  event_mode?: string;
  event_type?: string;
  eventType?: string;
  type?: string;
  state?: { state?: string } | null;
  city?: { city?: string } | null;
  user_templates?: {
    receive_email?: string | null;
    template_data?: string | null;
  }[];
};

const API_URL = "https://demo-web-preview.com/givease/api/get-events";
const ASSET_BASE_URL = "https://demo-web-preview.com/givease/public/";

const toAssetUrl = (path: string | null | undefined) => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${ASSET_BASE_URL}${path.replace(/^\/+/, "")}`;
};

const formatDateTime = (date?: string, time?: string) => {
  if (!date) return "";

  const dateValue = new Date(`${date}T${time || "00:00"}:00`);
  if (Number.isNaN(dateValue.getTime())) return date;

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(dateValue);
};

const getTemplateImage = (event: ApiEvent) => {
  const serializedTemplate = event.user_templates?.[0]?.template_data;
  if (!serializedTemplate) return null;

  const match = serializedTemplate.match(
    /s:\d+:["']banner_image["'];s:\d+:["']([^"']+)["']/i,
  );

  return match?.[1] ?? null;
};

export const mapApiEvent = (event: ApiEvent): AppEvent => {
  const dateValue = event.date ? new Date(`${event.date}T00:00:00`) : null;
  const month =
    dateValue && !Number.isNaN(dateValue.getTime())
      ? dateValue.toLocaleDateString("en-US", { month: "short" }).toUpperCase()
      : "TBD";
  const day =
    dateValue && !Number.isNaN(dateValue.getTime())
      ? String(dateValue.getDate()).padStart(2, "0")
      : "--";

  const city = event.city?.city?.trim();
  const state = event.state?.state?.trim();
  const location = [city, state].filter(Boolean).join(", ") || "Location TBD";
  const organizer =
    event.user_templates?.[0]?.receive_email?.trim() || "Givease";
  const category =
    [event.category, event.event_category, event.event_mode]
      .find((value) => typeof value === "string" && value.trim().length > 0)
      ?.trim() || "In-Person";
  const eventType =
    [event.event_type, event.eventType, event.type]
      .find((value) => typeof value === "string" && value.trim().length > 0)
      ?.trim() || null;

  return {
    id: String(event.id),
    date: event.date || "",
    month,
    day,
    title: event.title?.trim() || "Untitled Event",
    location,
    organizer,
    category,
    cause: "Community",
    eventType,
    dateTime: formatDateTime(event.date, event.time),
    venue: "",
    description: event.description?.trim() || "More event details coming soon.",
    imageUrl: toAssetUrl(event.img_path || getTemplateImage(event)),
  };
};

export const useEvents = () => {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL);
      const payload = await response.json();
      const apiEvents = Array.isArray(payload.event)
        ? payload.event
        : Array.isArray(payload.data?.events)
          ? payload.data.events
          : null;

      if (!response.ok || payload.status === false || !apiEvents) {
        throw new Error(payload.message || "Unable to load events.");
      }

      setEvents(apiEvents.map(mapApiEvent));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load events.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadEvents();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, []);

  return { events, loading, error, reload: loadEvents };
};
