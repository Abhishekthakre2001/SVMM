
"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  ShieldCheck,
  ArrowUp,
  BookOpen,
} from "lucide-react";

type TermsSection = {
  title: string;
  content: string[];
};

type TermsAndConditionsProps = {
  sections?: TermsSection[];
};

const defaultSections: TermsSection[] = [
  {
    title: "Terms",
    content: [
      "This document is published in accordance with the provisions of Rule 3 (1) of the Information Technology (Intermediaries Guidelines) Rules, 2011, which require publishing the rules and regulations, privacy policy and Terms of Use for access or usage of www.swamivivekanandmedicalmission.org.",
      "The domain name www.swamivivekanandmedicalmission.org is owned by Swami Vivekanand Medical Mission, Arogya Seva Kendra, Wardha Road, Parsodi (Khapri), District Nagpur – 441108.",
      "Your use of this website and its services and tools is governed by these Terms of Use and applicable policies incorporated herein by reference. By using this website, you agree to be bound by these terms and applicable policies.",
      "For these Terms of Use, “You” or “User” means any natural or legal person using the website. “We”, “Us” or “Our” refers to Swami Vivekanand Medical Mission.",
      "We reserve the right to change, modify, add or remove portions of these Terms of Use at our discretion. Users are responsible for reviewing these terms periodically. Continued use of the website following publication of changes constitutes acceptance of the revised terms.",
      "ACCESSING, BROWSING OR OTHERWISE USING THE SITE INDICATES YOUR AGREEMENT TO THESE TERMS OF USE. Please read them carefully before proceeding. By accepting these terms, you also agree to the applicable website policies, including the Privacy Policy."
    ],
  },
  {
    title: "Membership Eligibility",
    content: [
      "Use of this website is available only to persons who can form legally binding contracts under the Indian Contract Act, 1872.",
      "Persons who are incompetent to contract under the Indian Contract Act, 1872, including minors and undischarged insolvents, are not eligible to register or transact on this website.",
      "If you are under 18 years of age, you shall not register as a user or transact on this website. A parent or legal guardian may use the website or undertake a transaction on behalf of a minor.",
      "We reserve the right to terminate membership or refuse access if we discover that a user is under 18 years of age."
    ],
  },
  {
    title: "Your Account and Registration Obligations",
    content: [
      "You are responsible for maintaining the confidentiality of your display name and password and for all activities that occur under your account.",
      "You agree to provide true, accurate, current and complete information. If information is found to be false, inaccurate, incomplete or misleading, we reserve the right to suspend or terminate your membership or block access to the website.",
      "You agree to indemnify Swami Vivekanand Medical Mission against losses arising from false, distorted, manipulated, defamatory, vulgar, obscene, fraudulent or misleading information provided by you."
    ],
  },
  {
    title: "Communications",
    content: [
      "When you use this website, send emails or provide information or other communications to us, you consent to communicate through electronic records and to receive communications from us by email or other electronic or non-electronic means.",
      "The website may provide a platform through which users access services and interact with one another. The terms applicable to individual services will form part of these Terms of Use.",
      "Users must not send unsolicited bulk emails, spam or unsolicited commercial communications through the website. We reserve the right to filter, monitor or block such communications and may terminate services for violations.",
      "Users shall not upload, post, transmit, publish or distribute unlawful, harmful, threatening, abusive, harassing, defamatory, obscene or otherwise objectionable material.",
      "Users are responsible for maintaining the confidentiality of their login credentials and for transactions performed using their accounts or payment instruments.",
      "Users must comply with the Information Technology Act, 2000 and all applicable rules and regulations while using the website.",
      "Users release and indemnify the website and its officers and representatives from liabilities arising from actions of other users. Users should exercise caution when interacting with other users or relying on information posted by them.",
      "Users must not infringe intellectual property rights or download or retain information from computer systems for unlawful purposes.",
      "We make reasonable efforts to maintain the website but do not warrant uninterrupted operation, error-free services or freedom from viruses and other harmful components.",
      "Payments for services, where applicable, may be required in advance. Refunds, if any, are subject to our discretion and applicable policies. We do not guarantee server uptime or uninterrupted application availability.",
      "We are not responsible for spam, viruses, data loss, service interruptions or other events beyond our reasonable control.",
      "Users are responsible for the privacy settings they choose and for ensuring that information they submit is shared appropriately."
    ],
  },
  {
    title: "Use of the Website",
    content: [
      "You agree that your use of this website shall comply with all applicable laws and the following principles.",
      "You shall not upload, publish, transmit or share information that belongs to another person without permission, is unlawful, harmful, threatening, abusive, harassing, defamatory, obscene, pornographic, hateful or otherwise objectionable.",
      "You shall not publish misleading information, harass others, distribute spam, promote illegal activities or infringe the intellectual property, privacy or publicity rights of any person or entity.",
      "You shall not upload content that exploits minors or other persons, solicits personal information unlawfully, or provides instructions for illegal activities.",
      "You shall not attempt to gain unauthorized access to the website, user accounts, servers, networks or other connected systems. Hacking, password mining, vulnerability probing, scanning and bypassing security measures are prohibited.",
      "You shall not impersonate another person, manipulate message headers, distribute malware or use software or routines intended to disrupt the website or another user's access.",
      "You shall not interfere with another user's use and enjoyment of the website or impose an unreasonable load on its infrastructure.",
      "You shall not use automated devices, robots, spiders, page-scraping tools or similar methods to access, copy or monitor website content without authorization.",
      "You shall not use website information to harass, abuse or harm another person, or to advertise or solicit other users without prior consent.",
      "You agree to comply with the Information Technology Act, 2000, its rules and all other applicable domestic and international laws.",
      "You grant us a non-exclusive, worldwide, royalty-free right to use information you submit for the purposes described in these Terms of Use and the applicable Privacy Policy.",
      "We reserve the right to monitor, remove or edit content that we believe violates these Terms of Use or applicable law. Users remain solely responsible for content they submit or publish.",
      "You acknowledge that information publicly shared on the website may be accessed or used by others. Please exercise care when disclosing personal information.",
      "We reserve the right to take necessary action and claim damages arising from participation in denial-of-service or distributed denial-of-service activities."
    ],
  },
  {
    title: "Consent to Use of Data",
    content: [
      "You agree that the website may collect technical information such as your IP address and, where applicable, registration information including your name, email address, contact details, age, occupation, preferences, billing information, device information and standard web log information.",
      "We may collect information necessary to provide website services, process transactions, support users and improve the website, in accordance with the applicable Privacy Policy.",
      "You agree that information collected through registration or use of paid or unpaid services may be used, transferred, processed and stored as described in the Privacy Policy and applicable law.",
      "You agree that we may access, store and use information you provide in accordance with our Privacy Policy.",
      "Where a service requests access to device contacts or connected social media accounts, such information may be processed only as described in the applicable service permissions and Privacy Policy.",
      "You retain ownership of content and information you submit, subject to the rights and licences granted to us under these Terms of Use.",
      "You agree to provide only content and information that you are legally entitled to share and that does not violate another person's rights.",
      "We may use feedback or suggestions you provide about our services without an obligation to provide compensation."
    ],
  },
  {
    title: "Contents Posted on Site",
    content: [
      "All text, graphics, user interfaces, visual interfaces, photographs, trademarks, logos, sounds, music and artwork are collectively referred to as Content.",
      "Except as expressly permitted by these Terms of Use, no part of this website or its Content may be copied, reproduced, republished, uploaded, posted, publicly displayed, encoded, translated, transmitted or distributed without prior written consent.",
      "Information made available for downloading may be used only for personal, non-commercial informational purposes, without removing proprietary notices or modifying the information.",
      "Users are responsible for notes, messages, emails, photographs, drawings, profiles, opinions, ideas, images, videos, audio files and other materials they post or transmit.",
      "By submitting content, you grant us the rights described in these Terms of Use and the applicable Privacy Policy, subject to applicable law."
    ],
  },
  {
    title: "Privacy",
    content: [
      "We consider protection of your privacy an important principle. Information collected through the website is stored and processed using reasonable physical and technological security measures in accordance with applicable law.",
      "Our current Privacy Policy applies to the collection, storage, processing and use of your information. If you object to your information being used or transferred as described in that policy, please do not use the website.",
      "In the event of a merger, acquisition, restructuring or transfer of business or assets, personal information may be transferred to the relevant business entity, subject to applicable law and the Privacy Policy.",
      "Communications about services may be sent using the contact information you provide, subject to applicable consent requirements and laws."
    ],
  },
  {
    title: "Disclaimer of Warranties and Liability",
    content: [
      "This website and all materials, products and services made available through it are provided on an “as is” and “as available” basis, except where otherwise specified in writing.",
      "We do not warrant that the website will always be available or that information on the website is complete, true, accurate or non-misleading.",
      "We do not warrant that the website, its servers, information, content, materials, software or electronic communications are free of viruses or other harmful components.",
      "Website content is provided for general information and should not be treated as professional advice or relied upon as the sole basis for a decision.",
      "Links to third-party websites are provided for convenience. We do not control, endorse or accept responsibility for third-party websites, products, services or content."
    ],
  },
  {
    title: "Service Payment",
    content: [
      "We are not responsible for losses arising from lack of transaction authorization, exceeding agreed banking limits, payment processing issues or transaction declines.",
      "Payments for purchases or services on the website must be made in Indian Rupees, unless otherwise expressly stated.",
      "Payment instruments may be subject to verification and supporting documents may be requested where reasonably necessary to establish ownership of the payment instrument.",
      "Payment services may be facilitated through authorized banks, payment gateways and service providers. The terms of the relevant payment provider and issuing bank also apply.",
      "We reserve the right to impose transaction limits or refuse transactions where there is a history of questionable charges, policy violations or suspected unlawful activity."
    ],
  },
  {
    title: "Compliance with Laws",
    content: [
      "Users shall comply with all applicable laws and regulations while using the website and its Payment Facility, including applicable provisions relating to foreign exchange, customs, information technology, anti-money laundering, foreign contributions, income tax and import-export policy."
    ],
  },
  {
    title: "Buyer's Arrangement with Issuing Bank",
    content: [
      "All valid credit cards, debit cards, cash cards and other payment instruments are processed through an appropriate payment gateway or payment system infrastructure.",
      "Online bank transfers are processed using the gateway provided by the respective issuing bank.",
      "All such transactions are also governed by the terms and conditions agreed between the user and the relevant issuing bank or payment instrument provider."
    ],
  },
  {
    title: "Indemnity",
    content: [
      "You agree to indemnify and hold harmless Swami Vivekanand Medical Mission, its affiliates, subsidiaries, group companies, officers, directors, agents and employees against claims, demands, actions, losses, penalties and reasonable legal fees arising from your breach of these Terms of Use, the Privacy Policy or other applicable policies, your violation of law, or infringement of a third party's rights."
    ],
  },
  {
    title: "Applicable Law",
    content: [
      "These Terms of Use shall be governed by and interpreted in accordance with the laws of India.",
      "The courts at Nagpur shall have exclusive jurisdiction over matters arising in connection with these Terms of Use."
    ],
  },
  {
    title: "Trademark, Copyright and Restriction",
    content: [
      "This website is controlled and operated by Swami Vivekanand Medical Mission. All material on this website, including images, illustrations, audio clips and video clips, may be protected by copyright, trademark and other intellectual property rights.",
      "Website material is intended for personal, non-commercial use. You must not copy, reproduce, republish, upload, post, transmit or distribute such material without prior written consent.",
      "Modification or commercial use of website material without the owner's prior written consent is prohibited."
    ],
  },
  {
    title: "Trademark Complaint",
    content: [
      "Swami Vivekanand Medical Mission respects the intellectual property rights of others. If you believe that your trademark has been infringed, you may contact us at contactus@swamivivekanandmedicalmission.org."
    ],
  },
  {
    title: "Limitation of Liability",
    content: [
      "To the maximum extent permitted by applicable law, Swami Vivekanand Medical Mission shall not be liable for special, incidental, indirect or consequential damages arising in connection with these Terms of Use, even if advised of the possibility of such damages."
    ],
  },
  {
    title: "Contact Us",
    content: [
      "Please contact Swami Vivekanand Medical Mission for questions or comments regarding this website or these Terms of Use, including inquiries unrelated to copyright infringement.",
      "Email: contactus@swamivivekanandmedicalmission.org",
      "Address: Swami Vivekanand Medical Mission, Arogya Seva Kendra, Wardha Road, Parsodi (Khapri), Nagpur – 441108."
    ],
  },
  {
    title: "Policies",
    content: [
      "Email Abuse & Threat Policy",
      "Private communication, including email correspondence, is not regulated by the website. We encourage users to be professional, courteous and respectful when communicating by email.",
      "We may investigate unwanted emails that violate our policies, including threats of bodily harm, misuse of website systems, spoof or fake emails, unsolicited commercial email and offers to buy or sell outside the website.",
      "We will never ask you to provide sensitive information through email. If you receive a suspicious or spoof email, please report it through the Contact Us section.",
      "Users must not send spam, unsolicited commercial messages or threats of physical harm through email, telephone or public message boards.",
      "Policy violations may result in account privilege restrictions, account suspension, cancellation of listings, loss of special status or other appropriate action.",
      "Other Businesses: We are not responsible for the actions, products, content or services of third-party websites, affiliates or businesses linked to this website. Links do not constitute an endorsement or warranty of third-party offerings."
    ],
  },
];

export default function TermsAndConditions({
  sections = defaultSections,
}: TermsAndConditionsProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentSection = sections[currentPage];

  const progress = useMemo(
    () => ((currentPage + 1) / sections.length) * 100,
    [currentPage, sections.length]
  );

  const goToPage = (index: number) => {
    setCurrentPage(Math.max(0, Math.min(index, sections.length - 1)));
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-[#F7F8FC] py-8 sm:py-12">
      <div className="mx-auto  px-4 sm:px-6 lg:px-8">

        {/* Page heading */}
        <div className="mb-8 text-left">
          {/* <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#101D5C] text-white shadow-lg shadow-blue-950/10">
            <ShieldCheck size={27} />
          </div> */}

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D9580A]">
            Swami Vivekanand Medical Mission
          </p>

          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] sm:text-4xl lg:text-5xl">
            Terms & Conditions
          </h1>

          <p className="mx-auto mt-3  text-sm leading-7 text-gray-500 sm:text-base">
            Please read these terms carefully to understand the conditions
            governing your use of our website and services.
          </p>
        </div>

        {/* Progress */}
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-gray-500 sm:text-sm">
              Reading progress
            </span>
            <span className="text-xs font-bold tabular-nums text-[#101D5C] sm:text-sm">
              {currentPage + 1} of {sections.length} sections
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#D9580A] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">

          {/* Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

              <div className="flex items-center gap-3 bg-[#101D5C] px-5 py-5 text-white">
                <BookOpen size={20} className="text-[#F57C1F]" />
                <div>
                  <h2 className="text-sm font-bold">Document contents</h2>
                  <p className="mt-0.5 text-xs text-blue-100">
                    Browse all sections
                  </p>
                </div>
              </div>

              {/* Mobile selector */}
              <div className="p-4 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-[#101D5C]"
                  aria-expanded={mobileMenuOpen}
                >
                  <span>
                    {String(currentPage + 1).padStart(2, "0")}.{" "}
                    {currentSection.title}
                  </span>
                  <ChevronRight
                    size={18}
                    className={`transition-transform ${
                      mobileMenuOpen ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {mobileMenuOpen && (
                  <nav className="mt-3 max-h-72 space-y-1 overflow-y-auto">
                    {sections.map((section, index) => (
                      <button
                        key={section.title}
                        type="button"
                        onClick={() => goToPage(index)}
                        className={`w-full rounded-lg px-3 py-3 text-left text-sm transition ${
                          currentPage === index
                            ? "bg-orange-50 font-bold text-[#D9580A]"
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <span className="mr-2 text-xs opacity-60">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {section.title}
                      </button>
                    ))}
                  </nav>
                )}
              </div>

              {/* Desktop navigation */}
              <nav className="hidden max-h-[650px] space-y-1 overflow-y-auto p-3 lg:block">
                {sections.map((section, index) => (
                  <button
                    key={section.title}
                    type="button"
                    onClick={() => goToPage(index)}
                    aria-current={currentPage === index ? "step" : undefined}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition-all ${
                      currentPage === index
                        ? "bg-[#FFF3EB] font-semibold text-[#D9580A]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-[#101D5C]"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                        currentPage === index
                          ? "bg-[#D9580A] text-white"
                          : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-5">{section.title}</span>
                  </button>
                ))}
              </nav>

              <div className="border-t border-gray-100 p-4">
                <div className="flex items-center gap-2 text-xs leading-5 text-gray-500">
                  <ShieldCheck size={16} className="shrink-0 text-green-600" />
                  Your access to this website is subject to these terms.
                </div>
              </div>
            </div>
          </aside>

          {/* Main document */}
          <section className="min-w-0 lg:col-span-8 xl:col-span-9">
            <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

              {/* Document header */}
              <div className="border-b border-gray-100 px-5 py-6 sm:px-8 sm:py-8">
                <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D9580A]">
                  <FileText size={15} />
                  Legal documentation
                </div>

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-gray-400">
                      SECTION {String(currentPage + 1).padStart(2, "0")}
                    </p>
                    <h2 className="font-[Fraunces] text-2xl font-bold leading-tight text-[#101D5C] sm:text-3xl">
                      {currentSection.title}
                    </h2>
                  </div>

                  <span className="w-fit rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#D9580A]">
                    {currentPage + 1} / {sections.length}
                  </span>
                </div>
              </div>

              {/* Section content */}
              <div className="min-h-[400px] px-5 py-7 sm:px-8 sm:py-9">
                <div className="max-w-none space-y-6">
                  {currentSection.content.map((paragraph, index) => (
                    <div key={index} className="flex gap-4">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F57C1F]" />
                      <p className="text-sm leading-8 text-gray-600 sm:text-[15px]">
                        {paragraph}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pagination */}
              <div className="border-t border-gray-100 bg-[#FAFBFD] px-5 py-5 sm:px-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-[#101D5C] transition hover:border-[#101D5C] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {sections.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => goToPage(index)}
                        aria-label={`Go to section ${index + 1}`}
                        aria-current={currentPage === index ? "page" : undefined}
                        className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold transition ${
                          currentPage === index
                            ? "bg-[#101D5C] text-white shadow-sm"
                            : "bg-white text-gray-500 hover:bg-orange-50 hover:text-[#D9580A]"
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === sections.length - 1}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9580A] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-orange-900/10 transition hover:bg-[#101D5C] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </article>

            {/* Bottom note */}
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 shrink-0 text-[#101D5C]" size={20} />
                <p className="text-xs leading-6 text-gray-600">
                  By accessing or using our website, you acknowledge that you
                  have read and understood the applicable Terms & Conditions.
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex shrink-0 items-center gap-2 text-xs font-bold text-[#101D5C] hover:text-[#D9580A]"
              >
                Back to top
                <ArrowUp size={15} />
              </button>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-10 border-t border-gray-200 pt-6 text-center">
          <p className="text-xs leading-6 text-gray-500">
            © {new Date().getFullYear()} Swami Vivekanand Medical Mission.
            All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
