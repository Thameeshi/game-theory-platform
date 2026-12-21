import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Video } from 'lucide-react';

interface CalEvent {
  title: string;
  time: string;
  color: 'blue' | 'orange' | 'green';
  href?: string;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function MiniCalendar({
  liveClassUrl,
  pendingCount = 0,
  role = 'instructor',
}: {
  liveClassUrl?: string;
  pendingCount?: number;
  role?: 'instructor' | 'student';
}) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const firstDayOffset = useMemo(() => {
    const jsDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
    return (jsDay + 6) % 7; // Convert to Mon=0..Sun=6
  }, [viewYear, viewMonth]);

  const daysInMonth = useMemo(() => new Date(viewYear, viewMonth + 1, 0).getDate(), [viewYear, viewMonth]);

  const isToday = (day: number) =>
    day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  const eventsForDay = (day: number): CalEvent[] => {
    const list: CalEvent[] = [];
    const dow = new Date(viewYear, viewMonth, day).getDay();
    if (dow === 4) {
      list.push({
        title: 'Live Drop-In Class',
        time: '7:00 PM – 8:00 PM',
        color: 'blue',
        href: liveClassUrl,
      });
    }
    if (isToday(day) && pendingCount > 0) {
      list.push({
        title: role === 'instructor' ? `${pendingCount} to grade` : `${pendingCount} task${pendingCount > 1 ? 's' : ''} due`,
        time: 'Today',
        color: 'orange',
      });
    }
    if (day === daysInMonth || day === 28) {
      if (dow !== 4 && day === 28) {
        list.push({
          title: role === 'instructor' ? 'Weekly Check-In' : 'Weekly Quiz Check',
          time: 'Before 11:59 PM',
          color: 'green',
        });
      }
    }
    return list;
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const selectedEvents = eventsForDay(selectedDay);
  const selectedLabel = `${MONTHS[viewMonth].slice(0, 3)} ${selectedDay}`;

  return (
    <div className="editorial-card rounded-2xl p-5 space-y-4">
      {/* Month Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base">
          {MONTHS[viewMonth]} <span className="text-[#64625B] font-medium">{viewYear}</span>
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            aria-label="Previous month"
            className="w-7 h-7 rounded-lg hover:bg-[#F2EFE8] dark:hover:bg-[#252320] flex items-center justify-center text-[#64625B]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextMonth}
            aria-label="Next month"
            className="w-7 h-7 rounded-lg hover:bg-[#F2EFE8] dark:hover:bg-[#252320] flex items-center justify-center text-[#64625B]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-[11px] font-semibold text-[#64625B] py-1">
            {d}
          </div>
        ))}

        {/* Empty leading slots */}
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <div key={`e-${i}`} />
        ))}

        {/* Month Days */}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const t = isToday(day);
          const sel = selectedDay === day;
          const evs = eventsForDay(day);
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`relative h-9 rounded-lg text-xs font-semibold flex flex-col items-center justify-center transition-colors ${
                t
                  ? 'bg-[#D94826] text-white'
                  : sel
                  ? 'bg-[#18181B] text-white dark:bg-[#F4F2EC] dark:text-[#18181B]'
                  : 'hover:bg-[#F2EFE8] dark:hover:bg-[#252320] text-[#18181B] dark:text-[#F4F2EC]'
              }`}
            >
              <span>{day}</span>
              {evs.length > 0 && !t && !sel && (
                <span
                  className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                    evs[0].color === 'blue'
                      ? 'bg-[#2447B3]'
                      : evs[0].color === 'orange'
                      ? 'bg-[#D94826]'
                      : 'bg-[#1D6B4F]'
                  }`}
                />
              )}
              {evs.length > 0 && (t || sel) && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-white/85 dark:bg-[#18181B]/75" />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Schedule */}
      <div className="pt-3 border-t border-[#E6E2D8] dark:border-[#2D2B27] space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#64625B]">{selectedLabel}</div>
        {selectedEvents.length === 0 ? (
          <div className="text-xs text-[#64625B]">No scheduled events.</div>
        ) : (
          selectedEvents.map((ev, i) => (
            <div
              key={i}
              className={`px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs ${
                ev.color === 'blue'
                  ? 'bg-[#E6EEF9] text-[#2447B3]'
                  : ev.color === 'orange'
                  ? 'bg-[#FDECE6] text-[#D94826]'
                  : 'bg-[#E4F2EC] text-[#1D6B4F]'
              }`}
            >
              <div className="min-w-0">
                <div className="font-bold flex items-center gap-1.5 truncate">
                  {ev.color === 'blue' && <Video className="w-3.5 h-3.5 shrink-0" />}
                  {ev.title}
                </div>
                <div className="text-[11px] opacity-80">{ev.time}</div>
              </div>
              {ev.href && (
                <a
                  href={ev.href}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2 py-1 rounded-lg bg-white/90 text-[#2447B3] font-bold inline-flex items-center gap-1 shrink-0"
                >
                  Join <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
