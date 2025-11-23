import type { LucideIcon } from "lucide-react";
import {
  ActivityIcon,
  BarChart3Icon,
  BookCheckIcon,
  Building2Icon,
  CalendarClockIcon,
  ClipboardListIcon,
  FileTextIcon,
  GraduationCapIcon,
  HomeIcon,
  Layers3Icon,
  LineChartIcon,
  ListChecksIcon,
  ShieldIcon,
  Users2Icon,
  UsersIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon?: LucideIcon;
  permission?: string;
  items?: NavItem[];
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: HomeIcon },
    ],
  },
  {
    label: "Dormitories",
    items: [
      { title: "Dormitory List", href: "/dormitories", icon: Building2Icon },
    ],
  },
  {
    label: "Academic",
    items: [
      { title: "FANs", href: "/fans", icon: Layers3Icon },
      { title: "Classes", href: "/classes", icon: GraduationCapIcon },
      { title: "Class Schedules", href: "/class-schedules", icon: CalendarClockIcon },
      { title: "SKS Definitions", href: "/sks", icon: BookCheckIcon },
      { title: "SKS Exams", href: "/sks-exams", icon: ClipboardListIcon },
    ],
  },
  {
    label: "Students",
    items: [
      { title: "Student List", href: "/students", icon: UsersIcon },
      { title: "SKS Results", href: "/students/sks-results", icon: ListChecksIcon },
      { title: "FAN Completion", href: "/students/fan-completion", icon: ActivityIcon },
    ],
  },
  {
    label: "Teachers",
    items: [{ title: "Teacher Directory", href: "/teachers", icon: Users2Icon }],
  },
  {
    label: "Attendance",
    items: [
      { title: "Sessions", href: "/attendance/sessions", icon: CalendarClockIcon },
      { title: "Student Attendance", href: "/attendance/students", icon: ClipboardListIcon },
      { title: "Teacher Attendance", href: "/attendance/teachers", icon: ClipboardListIcon },
    ],
  },
  {
    label: "Security / UKS",
    items: [
      { title: "Leave Permits", href: "/security/leave-permits", icon: ShieldIcon },
      { title: "Health Statuses", href: "/security/health-statuses", icon: ActivityIcon },
    ],
  },
  {
    label: "Reports",
    items: [
      { title: "Attendance", href: "/reports/attendance", icon: BarChart3Icon },
      { title: "Leave Permits", href: "/reports/leave-permits", icon: FileTextIcon },
      { title: "Health", href: "/reports/health", icon: LineChartIcon },
      { title: "SKS Results", href: "/reports/sks", icon: BookCheckIcon },
      { title: "Mutations", href: "/reports/mutations", icon: Layers3Icon },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Users", href: "/admin/users", icon: UsersIcon },
      { title: "Roles", href: "/admin/roles", icon: ShieldIcon },
      { title: "Permissions", href: "/admin/permissions", icon: ListChecksIcon },
      { title: "Audit Logs", href: "/admin/audit-logs", icon: ClipboardListIcon },
    ],
  },
];
