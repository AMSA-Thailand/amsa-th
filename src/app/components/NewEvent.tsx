"use client";

import React, { useEffect, useState } from "react";
import EventCard from "./EventCard";
import { useLanguage } from "./LanguageContext";
import { PUBLIC_EVENT_YEARS } from "@/src/app/constants/eventYears";
import { supabase } from "@/src/lib/supabase";
import Link from "next/dist/client/link";
import { ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";

// แปลภาษา UI
const translations = {
  en: {
    eventTitle: "2025 Event",
    latestevents: "Latest Events",
    latesteventsdesc: "Stay updated with our upcoming activities and programs.",
    loading: "Loading...",
    error: "No events found",
    viewallevent: "View All Events",
  },
  th: {
    eventTitle: "กิจกรรมปี 2025",
    latestevents: "กิจกรรมล่าสุด",
    latesteventsdesc: "ติดตามกิจกรรมที่จะเกิดขึ้นเร็วๆนี้",
    loading: "โปรดรอสักครู๋...",
    error: "ไม่มีกิจกรรม",
    viewallevent: "ดูกิจกรรมทั้งหมด",
  },
};

// TypeScript interface ของ row events
/** Only the N most recent events get the "New" badge (homepage and /event alike). */
const NEW_BADGE_COUNT = 6;

interface EventItem {
  id: number;
  status: string;
  name_th: string;
  name_en: string;
  text_th: string;
  text_en: string;
  link: string;
  image: string;
  year: string;
}

export default function Event() {
  const { lang } = useLanguage();
  const t = translations[lang];

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const pathname = usePathname();
  const isEventPage = pathname.startsWith("/event");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        // ใช้แค่ EventItem type ไม่ใส่ table literal
        const { data, error } = await supabase
          .from("events")
          .select("*")
          .in("year", PUBLIC_EVENT_YEARS)
          .order("id", { ascending: false }); // เรียงจากใหม่ไปเก่า

        // type assertion
        const eventsData = data as EventItem[] | null;

        if (error) {
          console.error("Error fetching events:", error.message);
        } else if (eventsData) {
          setEvents(eventsData);
        }
      } catch (err) {
        console.error("Unexpected error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) return <div>{t.loading}</div>;
  if (!events.length) return <div>{t.error}</div>;

  return (
    <>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-5xl font-bold my-4 font-serif">
              {t.latestevents}
            </h2>
            <p className="text-slate-500">{t.latesteventsdesc}</p>
          </div>
          {pathname !== "/event" && (
            <Link
              href="/event"
              className="text-amsa-blue font-semibold flex items-center gap-2 hover:underline"
            >
              {t.viewallevent}
              <ArrowRight size={18} />
            </Link>
          )}
        </div>
        {/* <div className="pl-10 mx-5 pt-5 font-bold text-xl bg-white py-2 pb-8">
          New Event
        </div> */}
        {/* <div className="bg-white px-10 pb-20 grid max-sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((item) => {
            const name = lang === "th" ? item.name_th : item.name_en;
            const text = lang === "th" ? item.text_th : item.text_en;

            return (
              <React.Fragment key={item.id}>
                {item.status && (
                  <EventCard
                    status={item.status}
                    name={name}
                    link={item.link}
                    text={text}
                    image={item.image}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div> */}
        <div className="bg-white px-10 pb-20 grid max-sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Homepage: latest 6 events. /event: all events. */}
          {(isEventPage ? events : events.slice(0, 6)).map((item, index) => {
            const name = lang === "th" ? item.name_th : item.name_en;
            const text = lang === "th" ? item.text_th : item.text_en;

            return (
              <EventCard
                key={item.id}
                // events are sorted newest first, so the first N are the latest
                status={index < NEW_BADGE_COUNT ? "New" : ""}
                name={name}
                link={item.link}
                text={text}
                image={item.image}
                year={item.year}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
