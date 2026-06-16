"use client";

import { useEffect, useRef, useState } from "react";
import NepaliDatePicker from "@anuz-pandey/nepali-date-picker";
import "@anuz-pandey/nepali-date-picker/dist/nepali-date-picker.min.css";
import NepaliDate from "nepali-date-converter";

interface NepaliDateInputProps {
  name: string;
  defaultValue?: string;
  className?: string;
}

export default function NepaliDateInput({
  name,
  defaultValue,
  className,
}: NepaliDateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [englishDateValue, setEnglishDateValue] = useState<string>("");
  const pickerRef = useRef<any>(null);

  useEffect(() => {
    if (!inputRef.current || !containerRef.current) return;

    // Set initial value: convert default English date to Nepali date string for display
    if (defaultValue) {
      const englishDate = new Date(defaultValue);
      const nepaliDate = new NepaliDate(englishDate);
      const formatted = nepaliDate.format("YYYY-MM-DD");
      inputRef.current.value = formatted;
      setEnglishDateValue(defaultValue);
    } else {
      // Today in Nepali format
      const today = new NepaliDate();
      const formatted = today.format("YYYY-MM-DD");
      inputRef.current.value = formatted;
      setEnglishDateValue(new Date().toISOString().slice(0, 10));
    }

    // Initialize Nepali Date Picker
    pickerRef.current = new NepaliDatePicker(`#${inputRef.current.id}`, {
      onChange: (dateString: string) => {
        // dateString is in YYYY-MM-DD format (Nepali)
        if (dateString && dateString.length === 10) {
          const parts = dateString.split("-");
          const nepaliYear = parseInt(parts[0], 10);
          const nepaliMonth = parseInt(parts[1], 10);
          const nepaliDay = parseInt(parts[2], 10);

          // Create Nepali date and convert to English (JS Date)
          const nepaliDate = new NepaliDate(nepaliYear, nepaliMonth, nepaliDay);
          const englishDate = nepaliDate.toJsDate();
          const englishDateStr = englishDate.toISOString().slice(0, 10);

          setEnglishDateValue(englishDateStr);
          inputRef.current!.value = dateString;
        }
      },
    });

    return () => {
      // Cleanup if needed
    };
  }, [defaultValue]);

  return (
    <div>
      <div ref={containerRef} style={{ position: "relative" }}>
        <input
          ref={inputRef}
          id={`nepali-date-${name}`}
          type="text"
          className={className}
          readOnly
          placeholder="Select date"
        />
      </div>
      {/* Hidden input to send English date to server */}
      <input type="hidden" name={name} value={englishDateValue} />
    </div>
  );
}
