# Healthcare Website Sitemap and Navigation

**Status:** Provisional research deliverable. The organization, specialty, logo, and final content inventory still need confirmation.

## Reference review

Reviewed on 24 November 2026:

- [National Cancer Institute, Nagpur](https://ncinagpur.in/) — oncology-focused navigation grouped into About Us, Patient Care, Services, Clinical Departments, and Academics, with direct Donation and Contact links. The homepage emphasizes care pathways, oncology services, research and education, patient statistics, institutional milestones, videos, newsletters, and news/events. Its medical-oncology detail page combines department scope, clinicians, patient services, statistics, gallery, and emergency contacts.
- [Madhav Netralaya](https://www.madhavnetralaya.org/) — ophthalmology-focused navigation grouped into About Us, Departments, Academic, Events, Media & Features, Careers, Get Involved, and center-specific information. Its department experience presents specialty-specific symptoms, diagnostics, procedures, equipment, patient facilities, FAQs, specialists, and a department contact action. The homepage also surfaces helplines, accreditation, multiple centers, patient information, videos, and events.

The references are information-architecture examples, not a single combined institution. The final department and treatment catalog must be selected for the actual organization.

## Proposed public sitemap

```text
/
├── about/
│   ├── overview
│   ├── history
│   ├── vision-and-mission
│   ├── leadership
│   ├── governance
│   ├── quality-and-accreditation
│   └── campus-and-facilities
├── departments/
│   └── [department-slug]/
│       ├── overview
│       ├── care-and-diagnostics
│       ├── treatments
│       ├── doctors
│       ├── facilities-and-equipment
│       └── frequently-asked-questions
├── treatments/
│   └── [treatment-slug]
├── services/
│   └── [service-slug]
├── doctors/
│   └── [doctor-slug]
├── patient-care/
│   ├── plan-your-visit
│   ├── appointments
│   ├── outpatient-services
│   ├── inpatient-services
│   ├── financial-assistance-and-insurance
│   ├── patient-support
│   └── frequently-asked-questions
├── facilities/
│   └── [facility-slug]
├── research/
│   ├── overview
│   ├── clinical-trials
│   └── publications
├── education/
│   ├── academic-programs
│   ├── training-and-fellowships
│   └── continuing-medical-education
├── news-events/
│   ├── news/
│   │   └── [news-slug]
│   └── events/
│       └── [event-slug]
├── gallery/
│   ├── photos
│   └── videos
├── careers/
├── get-involved/                 # Enable only if relevant to the organization
│   ├── donations
│   ├── volunteering
│   └── community-outreach
├── contact/
│   ├── locations
│   ├── emergency-information
│   └── feedback
├── privacy-policy
├── terms-and-conditions
└── accessibility
```

Department pages should use a reusable template. The sections listed under `[department-slug]` are page sections, not separate routes unless the final content requires independently searchable pages.

### Specialty-specific configuration (choose one catalog)

- **Oncology reference:** Medical Oncology, Paediatric Oncology, Surgical Oncology, Radiation Oncology, Radiology, Nuclear Medicine, Laboratory Medicine, Anaesthesia and Pain Management, Internal Medicine and Critical Care, Rehabilitation, Psycho-Oncology.
- **Ophthalmology reference:** Cornea, Refractive Surgery and LASIK, Retina and Vitreous, Glaucoma, Cataract, Paediatric Ophthalmology, Ocular Immunology and Uveitis, Oculoplasty, Low Vision Rehabilitation, General Medicine, Ophthalmic Surgery.

These are observed examples from the references, not approved content for the target organization.

## Proposed main navigation hierarchy

```text
Home
About Us
  Overview
  History
  Vision & Mission
  Leadership & Governance
  Quality & Accreditation
  Campus & Facilities
Departments & Specialties
  Department directory
  [Each published department]
Treatments & Services
  Treatments
  Diagnostics
  Support services
Doctors
  Find a doctor
  [Doctor profiles]
Patient Care
  Plan your visit
  Appointments
  Outpatient services
  Inpatient services
  Financial assistance & insurance
  Patient support & FAQs
Research & Education
  Research
  Clinical trials
  Publications
  Academic programs
  Training & fellowships
  Continuing medical education
News & Events
  News
  Events
Media
  Photo gallery
  Video gallery
Careers
Get Involved                       [Optional]
  Donations                        [Optional]
  Community outreach               [Optional]
Contact
  Locations
  Emergency information
  Feedback
```

Use contextual mega-menu groups for About, Departments, Patient Care, and Research & Education. On small screens, render the same hierarchy as click-to-expand nested disclosures. Keep emergency contact and appointment actions visible independently of the menu.

## Admin navigation aligned to managed content

```text
/admin/login
/admin
├── pages
├── menus
├── departments
├── treatments
├── services
├── doctors
├── facilities
├── research
├── education
├── news
├── events
├── gallery
├── banners
├── media
├── inquiries
├── careers
└── settings
```

The public menu and all publishable modules should read from the same content source as their admin editors. The menu editor should model `id`, `title`, `url`, `parentId`, `sortOrder`, optional `icon`, `isVisible`, `openInNewTab`, and recursive `children`; rendering must recurse rather than impose a fixed depth. Publication, authorization, persistence, uploads, and CRUD require backend decisions in later phases.

## Decisions required before project setup for this target

1. Select the actual institution and specialty/catalog. The two references represent cancer care and eye care; they should not be merged.
2. Provide the organization name and original logo asset. No organization logo was present in the shared attachment or current workspace when this sitemap was prepared.
3. Confirm or revise this provisional sitemap, including optional donations, outreach, eye-bank, and academic-program sections.
