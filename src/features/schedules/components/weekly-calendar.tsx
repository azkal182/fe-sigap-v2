"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ClassSchedule } from "../types";

type WeeklyCalendarProps = {
  schedules: ClassSchedule[];
  isLoading?: boolean;
};

const DAYS_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const DAY_LABELS: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

export function WeeklyCalendar({ schedules, isLoading }: WeeklyCalendarProps) {
  // Group schedules by day
  const schedulesByDay = useMemo(() => {
    const grouped: Record<string, ClassSchedule[]> = {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
      sunday: [],
    };

    schedules.forEach((schedule) => {
      const day = schedule.day_of_week.toLowerCase();
      if (grouped[day]) {
        grouped[day].push(schedule);
      }
    });

    // Sort schedules within each day by start_time
    Object.keys(grouped).forEach((day) => {
      grouped[day].sort((a, b) => {
        const timeA = a.start_time || "00:00";
        const timeB = b.start_time || "00:00";
        return timeA.localeCompare(timeB);
      });
    });

    return grouped;
  }, [schedules]);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {DAYS_OF_WEEK.map((day) => (
          <Card key={day}>
            <CardHeader className="pb-3">
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {DAYS_OF_WEEK.map((day) => {
        const daySchedules = schedulesByDay[day] || [];
        return (
          <Card key={day} className="flex flex-col">
            <CardHeader className="border-b bg-muted/40 pb-3">
              <CardTitle className="text-base font-semibold">
                {DAY_LABELS[day]}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {daySchedules.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-2 p-3">
              {daySchedules.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No schedules</p>
              ) : (
                daySchedules.map((schedule) => (
                  <Link
                    key={schedule.id}
                    href={`/classes/${schedule.class_id}`}
                    className="block rounded-lg border bg-card p-3 transition-colors hover:bg-accent"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold leading-tight">{schedule.class_name ?? "Class"}</p>
                        {!schedule.is_active && (
                          <Badge variant="outline" className="text-xs">
                            Inactive
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{schedule.subject_name ?? "No subject"}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-medium">
                          {schedule.start_time} - {schedule.end_time}
                        </span>
                        {schedule.slot_name && (
                          <Badge variant="secondary" className="text-xs">
                            {schedule.slot_name}
                          </Badge>
                        )}
                      </div>
                      {schedule.teacher_name && (
                        <p className="text-xs text-muted-foreground">👤 {schedule.teacher_name}</p>
                      )}
                      {schedule.location && (
                        <p className="text-xs text-muted-foreground">📍 {schedule.location}</p>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
