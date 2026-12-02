"use client";

import { useState } from "react";
import { Button } from "@/components/shared/button";

const preferences = [
  {
    id: "product-updates",
    title: "Product updates",
    detail: "Occasional notes about new workspace features.",
    defaultChecked: true,
  },
  {
    id: "weekly-summary",
    title: "Weekly activity summary",
    detail: "A Monday overview of important workspace activity.",
    defaultChecked: false,
  },
  {
    id: "security-alerts",
    title: "Security alerts",
    detail: "Important account and access notifications.",
    defaultChecked: true,
  },
];

export function SettingsForm() {
  const [saved, setSaved] = useState(false);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
    >
      <div className="divide-y divide-[#edf0ed]">
        {preferences.map((preference) => (
          <label
            key={preference.id}
            htmlFor={preference.id}
            className="flex cursor-pointer items-center justify-between gap-5 py-5 first:pt-0 last:pb-0"
          >
            <span>
              <span className="block text-sm font-medium text-[#34443a]">
                {preference.title}
              </span>
              <span className="mt-1 block text-xs leading-5 text-[#879188]">
                {preference.detail}
              </span>
            </span>
            <input
              id={preference.id}
              type="checkbox"
              defaultChecked={preference.defaultChecked}
              className="size-4 shrink-0 accent-[#315e41]"
              onChange={() => setSaved(false)}
            />
          </label>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#edf0ed] pt-5">
        <Button type="submit" size="small">
          Save preferences
        </Button>
        {saved && (
          <span role="status" className="text-xs text-[#52715b]">
            Saved for this demo session.
          </span>
        )}
      </div>
      <p className="mt-3 text-[11px] leading-5 text-[#9aa39c]">
        Preferences are not persisted between visits in this starter.
      </p>
    </form>
  );
}
