
"use client";

import {
  HeartPulse,
  Baby,
  Users,
  Stethoscope,
  Activity,
  Heart,
  ScanHeart,
  Hospital,
  ClipboardCheck,
  HandHeart,
  Megaphone,
  Microscope,
  ShieldCheck,
  Brain,
  Apple,
  Dumbbell,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const approachItems = [
  {
    icon: Megaphone,
    title: "Awareness Campaigns",
    description:
      "Spreading awareness about heart disease and its risk factors through presentations, exhibitions and other suitable activities.",
  },
  {
    icon: ClipboardCheck,
    title: "Free Diagnostic Camps",
    description:
      "Organising free diagnostic camps for rural and urban communities with limited resources to support early screening and detection.",
  },
  {
    icon: HandHeart,
    title: "Further Evaluation & Treatment",
    description:
      "Facilitating further evaluation, advanced care and appropriate treatment for individuals identified with symptoms or risk factors.",
  },
];

const heartFacilities = [
  {
    icon: ScanHeart,
    title: "Cath Lab",
    description: "Facilities for Angiography and Angioplasty.",
  },
  {
    icon: Hospital,
    title: "Modular Cardiac Operation Theatre",
    description: "Dedicated cardiac operation theatre for adult and pediatric patients.",
  },
  {
    icon: HeartPulse,
    title: "Adult Recovery Unit",
    description: "Recovery and monitoring facilities for adult cardiac patients.",
  },
  {
    icon: Baby,
    title: "Pediatric Recovery Unit",
    description: "Dedicated recovery support for children undergoing cardiac treatment.",
  },
  {
    icon: Activity,
    title: "ICCU",
    description: "Intensive Cardiac Care Unit for patients requiring specialised monitoring.",
  },
  {
    icon: Stethoscope,
    title: "End-to-End OPD Services",
    description: "Outpatient consultation and care for heart-related conditions.",
  },
  {
    icon: Microscope,
    title: "Diagnostic Services",
    description: "ECHO, TMT, dietician, diabetologist and blood investigation services.",
  },
  {
    icon: Dumbbell,
    title: "Physiotherapy & Preventive Cardiology",
    description: "Physiotherapy, preventive cardiology, diet and diabetic care.",
  },
  {
    icon: Brain,
    title: "Yoga & Meditation",
    description: "Wellness support through yoga and meditation.",
  },
  {
    icon: ShieldCheck,
    title: "Pathology & Radiology Backup",
    description: "Pathology and other radiology services to support diagnosis and treatment.",
  },
  {
    icon: Megaphone,
    title: "Heart Health Awareness",
    description: "Awareness campaigns to encourage heart-healthy habits and early intervention.",
  },
  {
    icon: ClipboardCheck,
    title: "Planned Investigations",
    description: "Planned investigations for patients diagnosed with blood pressure and diabetes.",
  },
];

const focusAreas = [
  {
    icon: Baby,
    title: "Pediatric Heart Care",
    description:
      "Supporting children with minor or major congenital heart defects through awareness, early detection and access to appropriate medical attention.",
  },
  {
    icon: HeartPulse,
    title: "Adult Heart Care",
    description:
      "Addressing the growing burden of heart-related diseases among adults in both rural and urban communities.",
  },
  {
    icon: HandHeart,
    title: "Affordable Treatment",
    description:
      "Working to make critical and non-critical cardiac treatment more accessible to deserving patients who face financial constraints.",
  },
];

export default function HeartCenter() {
  return (
    <main className="bg-white text-slate-700">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#101D5C]">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-white" />
          <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full border-[55px] border-white" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:px-10 md:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-orange-200">
              <HeartPulse size={17} />
              Advanced Cardiac Care Initiative
            </div>

            <h1 className="font-[Fraunces] text-4xl font-semibold leading-tight text-white md:text-5xl lg:text-6xl">
              Advanced Treatment for{" "}
              <span className="text-[#F57C1F]">Heart Related Ailments</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-blue-100 md:text-lg">
              Working towards accessible and affordable cardiac care for
              deserving rural and urban communities across Nagpur district
              and Central India.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#heart-facilities"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F57C1F] px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
              >
                Explore Facilities
                <ArrowRight size={18} />
              </a>

              <a
                href="#our-approach"
                className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-[#101D5C]"
              >
                Our Approach
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl border border-white/20" />
            <div
              className="relative min-h-[280px] overflow-hidden rounded-2xl bg-cover bg-center shadow-2xl md:min-h-[420px]"
              style={{
                backgroundImage:
                  "url('https://web.archive.org/web/20251021105253im_/https://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/flat-lay-hands-holding-heart-shape-with-stethoscope_23-2148635205-1.png')",
              }}
              role="img"
              aria-label="Hands holding a heart shape with a stethoscope"
            />
            <div className="absolute -bottom-5 -left-5 hidden rounded-xl bg-white p-5 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-orange-100 p-3 text-[#D9580A]">
                  <HeartPulse size={28} />
                </div>
                <div>
                  <p className="font-[Fraunces] text-lg font-semibold text-[#101D5C]">
                    Every Heart Matters
                  </p>
                  <p className="text-sm text-slate-500">
                    Care with compassion
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
              About the Initiative
            </p>
            <h2 className="font-[Fraunces] text-3xl font-semibold leading-tight text-[#101D5C] md:text-4xl">
              Making Advanced Heart Care More Accessible
            </h2>
            <p className="mt-6 leading-8 text-slate-600">
              At a time when rising healthcare costs often make specialised
              treatment unaffordable for economically disadvantaged families,
              Swami Vivekanand Medical Mission (SVMM) is working to raise funds
              and mobilise support for better cardiac care.
            </p>
            <p className="mt-4 leading-8 text-slate-600">
              The initiative aims to facilitate both critical and non-critical
              heart treatments for deserving children and adults from rural
              and urban areas of Nagpur district and Central India, keeping
              each patient's health needs and financial condition in mind.
            </p>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-orange-50/70 p-7 md:p-9">
            <Heart className="mb-5 text-[#D9580A]" size={38} />
            <h3 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
              Care Beyond Financial Barriers
            </h3>
            <p className="mt-4 leading-7 text-slate-600">
              The goal is to connect patients with timely screening, further
              evaluation and appropriate treatment, so that financial
              limitations do not prevent deserving individuals from seeking
              essential cardiac care.
            </p>
          </div>
        </div>
      </section>

      {/* TARGET POPULATION */}
      <section className="bg-slate-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
              The Need for Cardiac Care
            </p>
            <h2 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-4xl">
              Situation in the Target Population
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Heart-related conditions affect both children and adults.
              Awareness, early diagnosis and access to treatment are essential
              to improving outcomes.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-100 md:p-9">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-[#D9580A]">
                <Baby size={30} />
              </div>
              <h3 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                Pediatric Heart Diseases
              </h3>
              <div className="my-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-orange-50 p-4">
                  <p className="font-[Fraunces] text-3xl font-bold text-[#D9580A]">
                    19.14
                  </p>
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    Per 1,000 individuals — reported prevalence
                  </p>
                </div>
                <div className="rounded-xl bg-orange-50 p-4">
                  <p className="font-[Fraunces] text-3xl font-bold text-[#D9580A]">
                    58%
                  </p>
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    Diagnosed between 0–5 years of age
                  </p>
                </div>
              </div>
              <p className="leading-7 text-slate-600">
                Many children are born with minor or major heart defects and
                may need timely medical attention. Lack of awareness,
                resources and access to medical facilities can delay diagnosis
                and treatment.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-100 md:p-9">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-[#101D5C]">
                <Users size={30} />
              </div>
              <h3 className="font-[Fraunces] text-2xl font-semibold text-[#101D5C]">
                Adult Heart Diseases
              </h3>
              <p className="mt-5 leading-7 text-slate-600">
                Changing lifestyles and environmental factors are contributing
                to a rise in heart-related diseases among both rural and urban
                adults. These conditions can result in loss of working hours,
                financial hardship and loss of life.
              </p>
              <div className="mt-6 rounded-xl bg-blue-50 p-5">
                <p className="font-semibold text-[#101D5C]">
                  The affordability challenge
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Patients from lower and middle income groups may find
                  treatments such as angioplasty and bypass surgery difficult
                  to afford.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MULTI-PRONGED APPROACH */}
      <section
        id="our-approach"
        className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20"
      >
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
            Our Strategy
          </p>
          <h2 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-4xl">
            Adopting a Multi-Pronged Approach
          </h2>
          <p className="mt-4 leading-7 text-slate-600">
            SVMM focuses on awareness, early detection and access to
            appropriate medical care.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {approachItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-50 text-[#D9580A] transition group-hover:bg-[#D9580A] group-hover:text-white">
                    <Icon size={28} />
                  </div>
                  <span className="font-[Fraunces] text-3xl font-bold text-orange-100">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                  {item.title}
                </h3>
                <p className="mt-3 leading-7 text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HEART CENTER FACILITIES */}
      <section
        id="heart-facilities"
        className="bg-[#101D5C] py-16 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-orange-300">
              Specialised Cardiac Infrastructure
            </p>
            <h2 className="font-[Fraunces] text-3xl font-semibold text-white md:text-4xl">
              Heart Center Facilities
            </h2>
            <p className="mt-4 leading-7 text-blue-100">
              The Heart Center aims to provide comprehensive cardiac services
              covering diagnosis, treatment, monitoring and management of
              heart-related conditions.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {heartFacilities.map((facility) => {
              const Icon = facility.icon;
              return (
                <div
                  key={facility.title}
                  className="rounded-xl border border-white/10 bg-white/[0.07] p-6 transition hover:border-orange-400/60 hover:bg-white/[0.12]"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#F57C1F] text-white">
                    <Icon size={24} />
                  </div>
                  <h3 className="font-[Fraunces] text-lg font-semibold text-white">
                    {facility.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-blue-100/80">
                    {facility.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMPLETE CARE */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
              Comprehensive Patient Care
            </p>
            <h2 className="font-[Fraunces] text-3xl font-semibold leading-tight text-[#101D5C] md:text-4xl">
              A Complete Approach to Every Patient's Heart Health
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              The Heart Center aims to offer a complete care pathway, from
              diagnostic testing to a research-based treatment plan tailored
              to each patient's health requirements and financial condition.
            </p>

            <div className="mt-7 space-y-4">
              {[
                "Diagnosis and early identification of cardiac conditions",
                "Further evaluation and appropriate treatment planning",
                "Monitoring and recovery support",
                "Preventive cardiology and lifestyle guidance",
                "Awareness and planned investigations for at-risk patients",
              ].map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-1 shrink-0 text-[#D9580A]"
                    size={20}
                  />
                  <p className="leading-7 text-slate-600">{point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-orange-50 p-6">
              <Baby className="mb-5 text-[#D9580A]" size={34} />
              <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                Children
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Early attention and cardiac care for pediatric patients.
              </p>
            </div>
            <div className="mt-8 rounded-2xl bg-blue-50 p-6">
              <HeartPulse className="mb-5 text-[#101D5C]" size={34} />
              <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                Adults
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Diagnosis and treatment support for adult heart conditions.
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-6">
              <Apple className="mb-5 text-[#101D5C]" size={34} />
              <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                Prevention
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Diet, diabetic care and preventive cardiology.
              </p>
            </div>
            <div className="mt-8 rounded-2xl bg-orange-50 p-6">
              <HandHeart className="mb-5 text-[#D9580A]" size={34} />
              <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                Support
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Working towards affordable care for deserving patients.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOCUS AREAS */}
      <section className="bg-slate-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#D9580A]">
              Our Commitment
            </p>
            <h2 className="font-[Fraunces] text-3xl font-semibold text-[#101D5C] md:text-4xl">
              Heart Care for Every Generation
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {focusAreas.map((area) => {
              const Icon = area.icon;
              return (
                <div
                  key={area.title}
                  className="rounded-2xl bg-white p-7 text-center shadow-sm"
                >
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#D9580A]">
                    <Icon size={30} />
                  </div>
                  <h3 className="font-[Fraunces] text-xl font-semibold text-[#101D5C]">
                    {area.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {area.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SUPPORT CTA */}
      <section className="bg-[#101D5C] px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-[#F57C1F]">
            <Heart size={34} />
          </div>
          <h2 className="font-[Fraunces] text-3xl font-semibold text-white md:text-4xl">
            Help Make Heart Care Accessible
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
            SVMM is looking for avenues to raise funds and garner support to
            facilitate better cardiac treatment for deserving children and
            adults. Together, we can help more families access the care they
            need.
          </p>
          <a
            href="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#F57C1F] px-7 py-3.5 font-semibold text-white transition hover:bg-orange-600"
          >
            Get in Touch
            <ArrowRight size={18} />
          </a>
        </div>
      </section>
    </main>
  );
}
