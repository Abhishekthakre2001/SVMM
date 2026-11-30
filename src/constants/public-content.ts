import type {
  DirectoryKind,
  DirectoryPageConfig,
  PublicContentRecord,
} from "@/types/public-content";

export const DIRECTORY_PAGES: Record<DirectoryKind, DirectoryPageConfig> = {
  departments: {
    kind: "departments",
    title: "Departments & specialties",
    eyebrow: "Find care",
    description:
      "Explore the departments and specialties available at this institution.",
    emptyTitle: "Department information is being prepared",
    emptyDescription:
      "The institution’s verified department directory will appear here when it has been added.",
    href: "/departments",
  },
  treatments: {
    kind: "treatments",
    title: "Treatments & services",
    eyebrow: "Care information",
    description:
      "Browse verified information about treatments, diagnostics, and support services.",
    emptyTitle: "Services will be listed here",
    emptyDescription:
      "Service information must be supplied and reviewed by the institution before publication.",
    href: "/treatments",
  },
  doctors: {
    kind: "doctors",
    title: "Find a doctor",
    eyebrow: "Care team",
    description:
      "Find clinician profiles and the departments they work with.",
    emptyTitle: "Clinician profiles are not available yet",
    emptyDescription:
      "Verified clinician information will be published here once provided by the institution.",
    href: "/doctors",
  },
  facilities: {
    kind: "facilities",
    title: "Facilities",
    eyebrow: "At the institution",
    description:
      "Learn about the facilities and practical resources available to visitors.",
    emptyTitle: "Facility information is being prepared",
    emptyDescription:
      "This section will show verified facility details once they are added.",
    href: "/facilities",
  },
  news: {
    kind: "news",
    title: "News",
    eyebrow: "Updates",
    description:
      "Read published institutional announcements and news.",
    emptyTitle: "No news has been published",
    emptyDescription:
      "Published news and announcements will appear here.",
    href: "/news-events/news",
  },
  events: {
    kind: "events",
    title: "Events",
    eyebrow: "What's happening",
    description:
      "Find upcoming events and read about recent institutional activities.",
    emptyTitle: "No events have been listed",
    emptyDescription:
      "Event details will appear here after they are published by the institution.",
    href: "/news-events/events",
  },
  careers: {
    kind: "careers",
    title: "Careers",
    eyebrow: "Work with us",
    description:
      "Explore career opportunities published by the institution.",
    emptyTitle: "No open roles are listed",
    emptyDescription:
      "Career opportunities will be listed here when available.",
    href: "/careers",
  },
  photos: {
    kind: "photos",
    title: "Photo gallery",
    eyebrow: "Gallery",
    description: "Browse photographs published by the institution.",
    emptyTitle: "The photo gallery is being prepared",
    emptyDescription:
      "Approved institutional photographs will appear here when added.",
    href: "/gallery/photos",
  },
  videos: {
    kind: "videos",
    title: "Video gallery",
    eyebrow: "Gallery",
    description: "Watch videos published by the institution.",
    emptyTitle: "The video gallery is being prepared",
    emptyDescription:
      "Approved institutional videos will appear here when added.",
    href: "/gallery/videos",
  },
};

export const ABOUT_SECTIONS: Record<
  string,
  { title: string; description: string }
> = {
  history: {
    title: "History",
    description:
      "Institution history and milestones will be published here after verification.",
  },
  "vision-and-mission": {
    title: "Vision & mission",
    description:
      "The institution’s approved vision and mission statements will appear here.",
  },
  leadership: {
    title: "Leadership",
    description:
      "Verified leadership profiles and responsibilities will be published here.",
  },
  governance: {
    title: "Leadership & governance",
    description:
      "The institution’s governance structure and board information will be published here.",
  },
  "leadership/governing-board": {
    title: "Governing Board",
    description:
      "Verified governing board information will be published here.",
  },
  "quality-and-accreditation": {
    title: "Quality & accreditation",
    description:
      "Accreditation and quality information will be listed here once verified.",
  },
  "campus-and-facilities": {
    title: "Campus & facilities",
    description:
      "Campus details and visitor facilities will be published here after review.",
  },
};

export const PATIENT_CARE_PAGES: Record<
  string,
  { title: string; description: string }
> = {
  "plan-your-visit": {
    title: "Plan your visit",
    description:
      "Review verified visitor information and confirm practical details directly with the institution before travelling.",
  },
  appointments: {
    title: "Appointments",
    description:
      "Appointment instructions and contact options will be published here when provided by the institution.",
  },
  "inpatient-services": {
    title: "Inpatient services",
    description:
      "Information for patients and caregivers about inpatient services will be published here after institutional review.",
  },
  "outpatient-services": {
    title: "Outpatient services",
    description:
      "Information about outpatient services and visitor processes will be published here after institutional review.",
  },
  "financial-assistance-and-insurance": {
    title: "Financial assistance & insurance",
    description:
      "Verified billing, insurance, and financial-assistance information will be published here by the institution.",
  },
  "patient-support": {
    title: "Patient support",
    description:
      "Patient support resources and approved contact information will be published here.",
  },
  "frequently-asked-questions": {
    title: "Frequently asked questions",
    description:
      "Frequently asked questions and institution-approved answers will be published here.",
  },
};

export const PUBLISHED_DIRECTORY_CONTENT: Record<
  DirectoryKind,
  PublicContentRecord[]
> = {
  departments: [],
  treatments: [],
  doctors: [],
  facilities: [],
  news: [],
  events: [],
  careers: [],
  photos: [],
  videos: [],
};
