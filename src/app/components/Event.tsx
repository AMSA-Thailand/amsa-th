"use client";

import React, { useEffect, useState } from "react";
import EventCard from "./EventCard";
import { useLanguage } from "./LanguageContext";
import { PUBLIC_EVENT_YEARS } from "@/src/app/constants/eventYears";
import { supabase } from "@/src/lib/supabase";

const translations = {
  en: { 
  eventTitle: 
    "2025 Event",
  loading: 
    "Loading...",
  error:
    "No events found",
  viewallevent:
    "View All Events"
   },
  th: { 
  eventTitle: 
    "กิจกรรมปี 2025",
  loading: 
    "โปรดรอสักครู๋...",
  error:
    "ไม่มีกิจกรรม",
  viewallevent:
    "ดูกิจกรรมทั้งหมด"
   },
  };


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

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data, error } = await supabase
          .from("events")
          .select("*")
          .in("year", PUBLIC_EVENT_YEARS)
          .order("id", { ascending: false });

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
      {/* <div className="pl-10 mx-5 pt-5 font-bold text-xl bg-white py-2 pb-8">
        {t.eventTitle} 
      </div>
      <div className="bg-white px-10 pb-20 grid max-sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((item) => {
          const name = lang === "th" ? item.name_th : item.name_en;
          const text = lang === "th" ? item.text_th : item.text_en;

          return (
            <React.Fragment key={item.id}>
              {
              // !item.status &&
               (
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
    </>
  );
}
