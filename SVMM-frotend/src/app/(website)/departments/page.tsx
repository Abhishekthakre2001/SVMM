
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  Stethoscope,
  UserRound,
  GraduationCap,
  HeartPulse,
} from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";
import { DepartmentApiError, listPublicDepartments } from "@/services/department-api";
import {
  DoctorApiError,
  getDoctorProfileImageUrl,
  listAllDoctors,
} from "@/services/doctor-api";

type Consultant = {
  name: string;
  qualification: string;
  image?: string;
};

type Department = {
  name: string;
  description: string;
  consultants: Consultant[];
};

const departments: Department[] = [
  {
    name: "Cardiac Physician",
    description:
      "Expert diagnosis, prevention and medical management of cardiovascular diseases and heart conditions.",
    consultants: [
      {
        name: "DR. SUCHI SINGH",
        qualification: "MBBS, MD, DM (CARDIO)",
      },
      {
        name: "DR. ACHYUT KHANDEKAR",
        qualification: "MBBS, DNB (CARDIO)",
      },
      {
        name: "DR. DINESH SHARMA",
        qualification: "NEUROVASCULAR AND INTERVENTIONAL RADIOLOGIST",
      },
    ],
  },
  {
    name: "Cardiac Surgery",
    description:
      "Specialised surgical consultation and care for cardiovascular and thoracic conditions.",
    consultants: [
      {
        name: "DR. SWAPNIL DESHPANDE",
        qualification: "MBBS, MCH (CARDIOVASCULAR & THORACIC)",
   
      },
      {
        name: "DR. SAMIT PATHAK",
        qualification: "MBBS, MS, MCH (CARDIOVASCULAR & THORACIC)",
        // image: "/images/doctors/dr-samit-pathak.jpg",
      },
    ],
  },
  {
    name: "Pediatric Cardiac Physician",
    description:
      "Specialised medical care, diagnosis and treatment for children with congenital and acquired heart conditions.",
    consultants: [
      {
        name: "DR. MANISH CHOKHANDRE",
        qualification: "MBBS, MD, FCPS (PEDIATRIC CARDIOLOGIST)",
      },
      {
        name: "DR. PRAMOD AMBATKAR",
        qualification: "MBBS, MD (PEDIATRIC CARDIOLOGIST)",
      },
    ],
  },
  {
    name: "Pediatric Cardiac Surgery",
    description:
      "Advanced surgical care for infants and children with congenital and other cardiac conditions.",
    consultants: [
      {
        name: "DR. SANDEEP KHANZODE",
        qualification: "MBBS, MCH (CARDIAC THORACIC & VASCULAR SURGERY)",
      },
    ],
  },
  {
    name: "Orthopedics",
    description:
      "Comprehensive treatment for bone, joint, muscle, sports injuries and musculoskeletal conditions.",
    consultants: [
      {
        name: "DR. ABHIJIT FULADI",
        qualification: "MBBS, D. ORTHO, DNB (ORTHO)",
      },
      {
        name: "DR. SIDDHARTH JAIN",
        qualification: "MBBS, MS (ORTHO - SPORTS INJURY)",
      },
      {
        name: "DR. TANAY NAHATKAR",
        qualification: "MBBS, MS (ORTHO)",
      },
    ],
  },
  {
    name: "Gynecology & Obstetrics",
    description:
      "Complete women's healthcare, pregnancy care, maternity services and gynecological treatment.",
    consultants: [
      {
        name: "DR. MEGHA THAKARE",
        qualification: "MBBS, DGO",
      },
      {
        name: "DR. SHILPA GHANMODE",
        qualification: "MBBS, MS",
      },
    ],
  },
  {
    name: "Ophthalmology",
    description:
      "Comprehensive eye care, vision assessment and medical and surgical treatment of eye disorders.",
    consultants: [
      {
        name: "DR. SONALI FULADI",
        qualification: "MBBS, DOMS (OPHTHALMOLOGY)",
      },
      {
        name: "DR. SUVARNA BALANKHE",
        qualification: "MBBS, DNB, FPOS",
      },
      {
        name: "DR. KAVITA DANDRA",
        qualification: "MBBS, DNB, DOMS, MNAMS, FCMS",
      },
      {
        name: "DR. SOPAN GUPTE",
        qualification: "MBBS, DNB, FICO (UK), FVRS",
      },
    ],
  },
  {
    name: "General Medicine",
    description:
      "Diagnosis and treatment of a wide range of adult medical conditions with comprehensive physician care.",
    consultants: [
      {
        name: "DR. SHAILESH LUTE",
        qualification: "MBBS, MD (MEDICINE)",
      },
      {
        name: "DR. RITESH VISHWAKARMA",
        qualification: "MBBS, MD (MEDICINE)",
      },
      {
        name: "DR. RUPALI IRATWAR",
        qualification: "MBBS, PGDD (DIABETES)",
      },
    ],
  },
  {
    name: "Intensive Care & Critical Care",
    description:
      "Specialised critical care and intensive monitoring for patients requiring advanced medical support.",
    consultants: [
      {
        name: "DR. SHAILESH LUTE",
        qualification: "MBBS, MD",
      },
    ],
  },
  {
    name: "General Surgery",
    description:
      "Surgical consultation and treatment for a wide range of general surgical conditions.",
    consultants: [
      {
        name: "DR. DILIP GUPTA",
        qualification: "MBBS, MS (GENERAL SURGERY)",
      },
      {
        name: "DR. SANJAY DAKHORE",
        qualification: "MBBS, MS (GENERAL SURGERY)",
      },
    ],
  },
  {
    name: "Laparoscopic Surgery",
    description:
      "Minimally invasive surgical procedures using advanced laparoscopic techniques.",
    consultants: [
      {
        name: "DR. HEMANT BHANARKAR",
        qualification: "MBBS, MS",
      },
      {
        name: "DR. SACHIN RAHANGDALE",
        qualification: "MBBS, MS, FICS",
      },
    ],
  },
  {
    name: "Surgical Oncology",
    description:
      "Specialised surgical management and treatment of various cancer conditions.",
    consultants: [
      {
        name: "DR. HARISH KELA",
        qualification: "MBBS, MS, MCH (SURGICAL ONCOLOGY)",
      },
    ],
  },
  {
    name: "Urology",
    description:
      "Diagnosis and treatment of urinary tract and male reproductive system conditions.",
    consultants: [
      {
        name: "DR. SUSHANT DEOLE",
        qualification: "MBBS, MS, MCH (UROLOGY)",
      },
    ],
  },
  {
    name: "Neurology",
    description:
      "Expert diagnosis and treatment of disorders affecting the brain, spinal cord, nerves and nervous system.",
    consultants: [
      {
        name: "DR. NILIMA BHALERAO",
        qualification: "MBBS, MD, DM (NEURO PHYSICIAN)",
      },
    ],
  },
  {
    name: "Neurosurgery",
    description:
      "Specialised surgical treatment for conditions affecting the brain, spine and nervous system.",
    consultants: [
      {
        name: "DR. AKSHAY PATIL",
        qualification: "MBBS, MS, MCH (NEUROSURGERY)",
      },
    ],
  },
  {
    name: "Plastic Surgery",
    description:
      "Reconstructive and plastic surgical care for a variety of medical and physical conditions.",
    consultants: [
      {
        name: "DR. PRANAM SADAWARTE",
        qualification: "MBBS, MS, MCH",
      },
    ],
  },
  {
    name: "Pediatrics",
    description:
      "Comprehensive healthcare, diagnosis and treatment for infants, children and adolescents.",
    consultants: [
      {
        name: "DR. KALYANI KADU",
        qualification: "MBBS, MD (PEDIATRICS)",
      },
      {
        name: "DR. NIRAVKUMAR PATEL",
        qualification: "MBBS, DCH (PEDIATRICS), DNB (PEDIATRICS)",
      },
    ],
  },
  {
    name: "Pediatric Surgery",
    description:
      "Specialised surgical care for newborns, infants, children and adolescents.",
    consultants: [
      {
        name: "DR. TUSHAR THAKRE",
        qualification: "MBBS, MS, MCH (PEDIATRIC SURGERY)",
      },
    ],
  },
  {
    name: "ENT",
    description:
      "Diagnosis and treatment of ear, nose and throat disorders and related conditions.",
    consultants: [
      {
        name: "DR. SUSHIL MESHRAM",
        qualification: "MBBS, DORL, DNB (ENT)",
      },
    ],
  },
  {
    name: "Nephrology",
    description:
      "Specialised medical care for kidney diseases, kidney function disorders and related conditions.",
    consultants: [
      {
        name: "DR. MOHIT KURUNDWADKAR",
        qualification: "MBBS, MD (GENERAL MEDICINE), DNB (NEPHROLOGY)",
      },
    ],
  },
  {
    name: "Psychiatry",
    description:
      "Professional assessment, diagnosis and treatment for mental health and psychiatric conditions.",
    consultants: [
      {
        name: "DR. SURBHI BORKAR",
        qualification: "MBBS, MD",
      },
    ],
  },
  {
    name: "Dermatology",
    description:
      "Comprehensive medical care for skin, hair and nail conditions.",
    consultants: [
      {
        name: "DR. ANAGHA KALKOTWAR",
        qualification: "MBBS, DNB (SKIN & DERMATOLOGY), DDV, FCPS",
      },
      {
        name: "DR. JAYANT BADKAS",
        qualification: "MBBS, MD, DVS",
      },
      {
        name: "DR. SHRADDHA MAHALLE",
        qualification: "MBBS, DDV",
      },
    ],
  },
  {
    name: "Dental",
    description:
      "Complete dental healthcare, oral hygiene, orthodontic treatment and dental procedures.",
    consultants: [
      {
        name: "DR. AKSHAY MULMULE",
        qualification: "BDS",
      },
      {
        name: "DR. GAURAV MANDLEKAR",
        qualification: "BDS",
      },
      {
        name: "DR. ALAGUSINDHU KASIRAJAN",
        qualification: "BDS, MDS (ORTHODONTICS)",
      },
      {
        name: "DR. MAMTA TALEKAR",
        qualification: "BDS",
      },
    ],
  },
  {
    name: "Diabetology",
    description:
      "Specialised diabetes management, blood sugar monitoring and preventive healthcare.",
    consultants: [
      {
        name: "DR. RUPALI IRATWAR",
        qualification: "MBBS, PGDD (DIABETES)",
      },
    ],
  },
  {
    name: "Radiology",
    description:
      "Advanced diagnostic imaging and radiological investigations to support accurate diagnosis and treatment.",
    consultants: [
      {
        name: "DR. PRASHANT ONKAR",
        qualification: "MBBS, MD",
      },
      {
        name: "DR. AMOL CHITNIS",
        qualification: "MBBS, MD",
      },
      {
        name: "DR. PRASHANT SHENDE",
        qualification: "MBBS, DMRE",
      },
    ],
  },
  {
    name: "Pathology",
    description:
      "Diagnostic laboratory services and pathological investigations for accurate medical assessment.",
    consultants: [
      {
        name: "DR. NANDINI MOGHE",
        qualification: "MBBS, MD (PATHOLOGY)",
      },
    ],
  },
  {
    name: "Anesthesiology",
    description:
      "Specialised anesthesia, pain management and perioperative patient care.",
    consultants: [
      {
        name: "DR. VINAY KULKARNI",
        qualification: "MBBS, MD (ANESTHESIA)",
      },
      {
        name: "DR. SHRIKANT BOBADE",
        qualification: "MBBS, MD (ANESTHESIA)",
      },
    ],
  },
  {
    name: "Gastroenterology",
    description:
      "Diagnosis and treatment of digestive system, liver, stomach and intestinal disorders.",
    consultants: [
      {
        name: "DR. SUDHIR TOMEY",
        qualification: "MBBS, MS, MCH (GASTRO)",
      },
      {
        name: "DR. DHANANJAY KANE",
        qualification: "MBBS, MS, FICS",
      },
      {
        name: "DR. VINEET GUPTA",
        qualification: "MBBS, MD, DM (GASTRO)",
      },
    ],
  },
  {
    name: "Physiotherapy",
    description:
      "Rehabilitation and physical therapy services to improve mobility, strength and recovery.",
    consultants: [
      {
        name: "DR. MAHESH WADVE",
        qualification: "MPT (PHYSIOTHERAPY)",
      },
      {
        name: "DR. SAGAR DESHPANDE",
        qualification: "BPT, MPTH, MSR",
      },
    ],
  },
  {
    name: "Diet & Nutrition",
    description:
      "Personalised dietary guidance and nutrition planning to support overall health and recovery.",
    consultants: [
      {
        name: "DT. AMISHA TAKOTE",
        qualification: "M.SC., CDE",
      },
    ],
  },
  {
    name: "Yoga Therapy",
    description:
      "Therapeutic yoga practices to support physical fitness, flexibility, relaxation and overall well-being.",
    consultants: [
      {
        name: "MISS. SWATI JAGTAP",
        qualification: "YIT, B.SC., M.SC. (YOGA THERAPY)",
      },
    ],
  },
];

export default function DepartmentsSpeciality() {
  const [visibleDepartments, setVisibleDepartments] = useState<Department[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([listPublicDepartments(), listAllDoctors()])
      .then(([activeDepartments, doctors]) => {
        if (!active) return;
        setVisibleDepartments(activeDepartments.map((department) => ({
          name: department.department,
          description:
            departments.find((item) => item.name === department.department)?.description
            ?? "Meet our specialist doctors and learn about the care available in this department.",
          consultants: doctors
            .filter((doctor) => String(doctor.department_id) === String(department.id))
            .map((doctor) => ({
              name: doctor.doctorname,
              qualification: doctor.degree,
              image: doctor.profile_image
                ? getDoctorProfileImageUrl(doctor.profile_image)
                : undefined,
            })),
        })));
        setLoadError("");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setLoadError(
          cause instanceof DepartmentApiError || cause instanceof DoctorApiError
            ? cause.message
            : "Unable to load the department directory.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <InnerPage
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Departments & Specialities" },
      ]}
    >
      <section className="">
        <div className="mx-auto px-5 md:px-8">
          {/* Heading */}
          <div className="mb-10 text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-[#D9580A]">
              <HeartPulse size={17} />
              Expert Medical Care
            </span>

            <h2 className="mt-5 font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-4xl">
              Departments & Specialities
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Explore our medical departments and meet our experienced
              consultants dedicated to providing quality healthcare.
            </p>
          </div>

          {loading && (
            <p role="status" className="mb-5 text-sm text-slate-500">
              Loading departments and doctors...
            </p>
          )}
          {loadError && (
            <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {loadError}
            </p>
          )}
          {!loading && !loadError && visibleDepartments.length === 0 && (
            <p className="mb-5 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
              No departments are currently available.
            </p>
          )}

          {/* Department Accordion */}
          <div className="space-y-4">
            {visibleDepartments.map((department, index) => {
              const isOpen = openIndex === index;

              return (
                <div
                  key={department.name}
                  className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-orange-200 shadow-lg shadow-orange-100/50"
                      : "border-slate-200 shadow-sm"
                  }`}
                >
                  {/* Accordion Header */}
                  <button
                    type="button"
                    onClick={() =>
                      setOpenIndex(isOpen ? null : index)
                    }
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left md:p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition ${
                          isOpen
                            ? "bg-[#101D5C] text-white"
                            : "bg-orange-50 text-[#D9580A]"
                        }`}
                      >
                        <Stethoscope size={23} />
                      </div>

                      <div>
                        <h3 className="font-[Fraunces] text-lg font-semibold text-[#101D5C] md:text-xl">
                          {department.name}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {department.consultants.length}{" "}
                          {department.consultants.length === 1
                            ? "Consultant"
                            : "Consultants"}
                        </p>
                      </div>
                    </div>

                    <ChevronDown
                      size={22}
                      className={`shrink-0 text-[#D9580A] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Accordion Content */}
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 pb-6 pt-6 md:px-6">
                      <p className="mb-7 max-w-3xl leading-7 text-slate-600">
                        {department.description}
                      </p>

                      <div className="mb-5 flex items-center gap-2">
                        <GraduationCap
                          size={21}
                          className="text-[#D9580A]"
                        />
                        <h4 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                          Our Consultants
                        </h4>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        {department.consultants.map((doctor) => (
                          <div
                            key={doctor.name}
                            className="group flex flex-col overflow-hidden rounded-xl border border-slate-100 bg-white transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg sm:flex-row"
                          >
                            {/* Doctor Image / Placeholder */}
                            <div
                              className={`relative flex h-48 w-full shrink-0 items-center justify-center overflow-hidden bg-orange-50 sm:h-auto sm:min-h-48 sm:w-40 ${
                                doctor.image ? "" : "text-[#D9580A]"
                              }`}
                            >
                              {doctor.image ? (
                                <Image
                                  src={doctor.image}
                                  alt={doctor.name}
                                  fill
                                  sizes="(max-width: 640px) 100vw, 160px"
                                  className="object-contain object-top transition duration-500 group-hover:scale-105"
                                  unoptimized
                                />
                              ) : (
                                <UserRound size={65} strokeWidth={1.2} />
                              )}
                            </div>

                            {/* Doctor Details */}
                            <div className="flex flex-1 flex-col justify-center p-5">
                              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-[#D9580A]">
                                <UserRound size={21} />
                              </div>

                              <h5 className="font-[Fraunces] text-lg font-bold text-[#101D5C]">
                                {doctor.name}
                              </h5>

                              <div className="my-3 h-1 w-12 rounded-full bg-[#F57C1F]" />

                              <p className="text-xs font-semibold leading-6 tracking-wide text-slate-600">
                                {doctor.qualification}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </InnerPage>
  );
}
