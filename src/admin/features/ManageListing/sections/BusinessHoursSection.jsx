import React from "react";
import { Clock, Copy, Plus, Trash2 } from "lucide-react";

export const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const createDefaultBusinessHours = () =>
  Object.fromEntries(
    WEEK_DAYS.map((day) => [
      day,
      {
        isClosed: day === "Sunday",
        is24Hours: false,
        slots: day === "Sunday" ? [] : [{ open: "09:00", close: "21:00" }],
      },
    ])
  );

export default function BusinessHoursSection({ formData, setFormData }) {
  const hours = formData.businessHours || createDefaultBusinessHours();

  const updateDay = (day, nextDayValue) => {
    setFormData((prev) => ({
      ...prev,
      businessHours: {
        ...(prev.businessHours || createDefaultBusinessHours()),
        [day]: nextDayValue,
      },
    }));
  };

  const setDayMode = (day, mode) => {
    const current = hours[day] || { isClosed: true, is24Hours: false, slots: [] };
    if (mode === "closed") {
      updateDay(day, { isClosed: true, is24Hours: false, slots: [] });
    } else if (mode === "24h") {
      updateDay(day, { isClosed: false, is24Hours: true, slots: [] });
    } else {
      updateDay(day, {
        isClosed: false,
        is24Hours: false,
        slots: current.slots?.length ? current.slots : [{ open: "09:00", close: "21:00" }],
      });
    }
  };

  const updateSlot = (day, slotIndex, field, value) => {
    const current = hours[day];
    const nextSlots = (current?.slots || []).map((slot, i) =>
      i === slotIndex ? { ...slot, [field]: value } : slot
    );
    updateDay(day, { ...current, slots: nextSlots });
  };

  const addSlot = (day) => {
    const current = hours[day];
    updateDay(day, {
      ...current,
      isClosed: false,
      is24Hours: false,
      slots: [...(current?.slots || []), { open: "14:00", close: "21:00" }],
    });
  };

  const removeSlot = (day, slotIndex) => {
    const current = hours[day];
    const nextSlots = (current?.slots || []).filter((_, i) => i !== slotIndex);
    updateDay(day, {
      ...current,
      isClosed: nextSlots.length === 0,
      slots: nextSlots,
    });
  };

  const copyMondayToAll = () => {
    const monday = hours.Monday || {
      isClosed: false,
      is24Hours: false,
      slots: [{ open: "09:00", close: "21:00" }],
    };
    const nextHours = Object.fromEntries(
      WEEK_DAYS.map((day) => [
        day,
        {
          isClosed: Boolean(monday.isClosed),
          is24Hours: Boolean(monday.is24Hours),
          slots: (monday.slots || []).map((s) => ({ open: s.open, close: s.close })),
        },
      ])
    );
    setFormData((prev) => ({ ...prev, businessHours: nextHours }));
  };

  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
          <Clock size={16} />
          <span>4. Business Hours</span>
        </h2>

        <button
          type="button"
          onClick={copyMondayToAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-[#e8f5ee] text-slate-600 hover:text-[#0f5c3e] border border-slate-200 hover:border-[#d1fae5] text-[11px] font-semibold transition cursor-pointer self-start sm:self-center"
        >
          <Copy size={12} />
          <span>Copy Monday to all days</span>
        </button>
      </div>

      <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
        {WEEK_DAYS.map((day) => {
          const schedule = hours[day] || { isClosed: true, is24Hours: false, slots: [] };
          const mode = schedule.is24Hours
            ? "24h"
            : schedule.isClosed
            ? "closed"
            : "open";

          return (
            <div
              key={day}
              className="p-3 sm:px-4 bg-white flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="flex items-center justify-between md:justify-start gap-3 md:w-64 shrink-0">
                <span className="text-xs font-bold text-slate-800 w-24">{day}</span>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                  {[
                    { value: "open", label: "Open" },
                    { value: "24h", label: "24h" },
                    { value: "closed", label: "Closed" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDayMode(day, opt.value)}
                      className={`px-2 py-1 rounded-md transition cursor-pointer ${
                        mode === opt.value
                          ? "bg-white text-[#0f5c3e] shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-2">
                {mode === "open" ? (
                  <div className="flex flex-col gap-2">
                    {(schedule.slots || []).map((slot, slotIdx) => (
                      <div key={slotIdx} className="flex items-center gap-2 flex-wrap">
                        <input
                          type="time"
                          value={slot.open || "09:00"}
                          onChange={(e) => updateSlot(day, slotIdx, "open", e.target.value)}
                          className="bg-[#f7faf8] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-[#0f5c3e]"
                        />
                        <span className="text-xs text-slate-400">to</span>
                        <input
                          type="time"
                          value={slot.close || "21:00"}
                          onChange={(e) => updateSlot(day, slotIdx, "close", e.target.value)}
                          className="bg-[#f7faf8] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-[#0f5c3e]"
                        />
                        {(schedule.slots || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSlot(day, slotIdx)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Remove slot"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                        {slotIdx === (schedule.slots || []).length - 1 && (
                          <button
                            type="button"
                            onClick={() => addSlot(day)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f5c3e] hover:underline ml-1 cursor-pointer"
                          >
                            <Plus size={12} />
                            <span>Split slot</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    {mode === "24h" ? "Open 24 Hours" : "Closed"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
