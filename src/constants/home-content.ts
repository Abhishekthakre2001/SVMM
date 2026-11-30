
import type { ImageProps } from "next/image";

// Empanelment logos
import mdindiaLogo from "../app/assets/enpanelment/mdindia.png";
import mediassistLogo from "../app/assets/enpanelment/mediassist.png";
import mjpjayLogo from "../app/assets/enpanelment/mjpjay.png";
import pmjayLogo from "../app/assets/enpanelment/pmjay.png";

// Hospital images
import hospital_1 from "../app/assets/hospital/hospital-1.png";
import hospital_2 from "../app/assets/hospital/hospital-2.png";
import hospital_3 from "../app/assets/hospital/hospital-3.png";

// Empanelment type
export type Empanelment = {
  name: string;
  category?: string;
  logo?: ImageProps["src"];
};

// News and Events type
export type NewsEventItem = {
  type: "News" | "Event";
  title: string;
  date: string;
  excerpt: string;
  href: string;
  image?: ImageProps["src"];
};

// Gallery type
export type GalleryImage = {
  src: ImageProps["src"];
  alt: string;
  caption: string;
};

// Highlight type
export type Highlight = {
  image: ImageProps["src"];
  imageAlt: string;
  title: string;
  description: string;
  cta: string;
  href: string;
};

// Empanelments
export const empanelments: Empanelment[] = [
  { name: "MDIndia", logo: mdindiaLogo },
  { name: "Medi Assist", logo: mediassistLogo },
  { name: "MJPJAY", logo: mjpjayLogo },
  { name: "PMJAY", logo: pmjayLogo },
];

// News and Events
export const newsEvents: NewsEventItem[] = [];

// Hospital Gallery
export const galleryImages: GalleryImage[] = [
  {
    src: hospital_1,
    alt: "Hospital campus building",
    caption: "Hospital Campus",
  },
  {
    src: hospital_2,
    alt: "Modern hospital interior",
    caption: "Hospital Interior",
  },
  {
    src: hospital_3,
    alt: "Hospital patient ward",
    caption: "Patient Ward",
  },
  {
    src: hospital_1,
    alt: "Hospital medical facilities",
    caption: "Medical Facilities",
  },
];

// Homepage carousel highlights

export const highlights: Highlight[] = [
  {
    image: hospital_1,
    imageAlt: "Cardiac care unit at Swami Vivekanand Medical Mission",
    title: "World-class cardiac care unit",
    description:
      "A cardiac care unit with BiPAP and ventilator support, serving patients across central India.",
    cta: "Learn more",
    href: "/facilities/heart-center",
  },
  {
    image: hospital_2,
    imageAlt: "Pathology and radiology services",
    title: "Diagnostics and ambulance, around the clock",
    description:
      "Pathology, radiology and ambulance services are available every hour of every day.",
    cta: "Patient information",
    href: "/patient-care",
  },
  {
    image: hospital_3,
    imageAlt: "Khapri hospital building",
    title: "Growing into a 350-bed hospital",
    description:
      "Our vision adds super specialty wings in neuro surgery, cardiac surgery and a National Sports Injury Centre.",
    cta: "Our vision",
    href: "/about",
  },
];

