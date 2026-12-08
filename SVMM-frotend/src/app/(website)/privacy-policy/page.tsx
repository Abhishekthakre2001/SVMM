
"use client";

import { useMemo, useState } from "react";
import {
  ShieldCheck,
  FileText,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  LockKeyhole,
  BookOpen,
} from "lucide-react";

type PolicySection = {
  title: string;
  content: string[];
};

const privacySections: PolicySection[] = [
  {
    title: "Privacy Policy",
    content: [
      "The Privacy Policy (hereinafter referred to as “the Policy”) provided below describes our use and protection of personal information or data you provide to us through SVMM, Khapri, Nagpur.",
      "SVMM, Khapri, Nagpur is the sole owner of www.swamivivekanandmedicalmission.org (hereinafter referred to as “SVMM, Khapri, Nagpur”). This Policy applies to the website and its services.",
      "You may be required to provide personally identifiable information at different points on our website. By accepting this Policy at the time of registration, you expressly consent to the collection, storage, use and disclosure of your personal information as described in this Policy and our Terms and Conditions."
    ],
  },
  {
    title: "Information Collection",
    content: [
      "When you visit or browse our website, certain information about you, such as your IP address, may be automatically stored by us.",
      "If you choose to use certain services on our website, you may be required to provide personal information for registration or access to those services or web pages.",
      "Such information may include your name, email address, contact address, mobile or telephone number, sex, age, occupation, interests, credit card information, billing information, financial information, content, IP address, standard web log information, computer hardware and software information and other information required for your interaction with our services.",
      "We may also collect demographic information that is not unique to you, such as preferences, favourites and similar details. In some cases, you may be asked to provide descriptive, cultural, preferential, social or lifestyle information.",
      "We may indirectly collect information about you when you use certain third-party services available through our website.",
      "We may also collect information about how you use our website, including the services you access and the areas or pages you visit."
    ],
  },
  {
    title: "Cookies and Other Tracking Technologies",
    content: [
      "Some of our web pages use cookies and other tracking technologies. A cookie is a small text file that may be used to collect information about website activity.",
      "Some cookies and other technologies may help recall personal information previously provided by a web user. Most browsers allow you to control cookies, including whether to accept them and how to remove them.",
      "You may configure your browser to notify you when a cookie is received or choose to block cookies. However, if you erase or block cookies, you may need to re-enter your original user ID and password to access certain parts of the website or application.",
      "Tracking technologies may record information such as internet domain and host names, IP addresses, browser software, operating system types, clickstream patterns and the dates and times when our website is accessed.",
      "Our use of cookies and other tracking technologies helps us improve our website and your browsing experience. We may also analyse information that does not contain personal information for trends and statistics."
    ],
  },
  {
    title: "Use of Information",
    content: [
      "If you choose to provide us with the information described in this Policy, you consent to its use, transfer, processing and storage on our servers.",
      "Information provided by you will not be given to third parties for marketing purposes or related activities without your prior consent. For this purpose, third parties do not include our group, holding or subsidiary companies, service partners or associates.",
      "If you choose to make your profile visible, information relating to your profile may be visible to third parties."
    ],
  },
  {
    title: "How We Use Your Information",
    content: [
      "The information provided by you may be used by us for the following purposes:",
      "1. To improve our website and provide a safe, smooth, user-friendly and customised experience.",
      "2. To improve and customise our services, content and other commercial or non-commercial features.",
      "3. To contact you for your opinions about our current services or possible new services.",
      "4. To send you information about our services, special deals and promotions.",
      "5. To request feedback about any or all of our services.",
      "6. To send marketing or promotional communications, subject to your preferences and applicable consent requirements.",
      "7. To create surveys, analysis and reports.",
      "8. To send newsletters where you have subscribed to receive them.",
      "9. To send service-related announcements when necessary.",
      "10. To provide opportunities to participate in contests or surveys. Participation is voluntary and may require additional information.",
      "11. To communicate updates about our website, services and other opportunities that may be of interest to you.",
      "12. To provide customer support, respond to service requests and understand how visitors use our website.",
      "13. To resolve disputes and troubleshoot problems.",
      "14. To prevent potentially prohibited or illegal activities and enforce applicable agreements.",
      "15. To provide service updates and promotional offers relating to our services.",
      "16. To comply with court orders, directions, legal requirements and requests from government authorities.",
      "17. To investigate potential violations of applicable national and international laws.",
      "18. To investigate deliberate damage to our website, services or their legitimate operation.",
      "19. To detect, prevent or address security and technical issues.",
      "20. To protect the rights, property and safety of our organisation, directors, employees and the general public.",
      "21. To respond to claims made by third parties.",
      "22. To facilitate services and communications involving our corporate group, affiliates and contracted service providers.",
      "23. To share information with other third parties where you have explicitly requested us to do so."
    ],
  },
  {
    title: "Information Sharing and Disclosure",
    content: [
      "If you consent to receive information about third-party opportunities, products or services, or make your profile visible, we may disclose relevant information to such third parties for communicating opportunities, services, products or job postings that may be of interest to you.",
      "We may use your personal information to communicate with you and determine whether you are interested in third-party services.",
      "Your information may be disclosed to our employees and service providers who provide services to us in connection with our website and its services. Such persons may access information provided by you to perform their assigned functions.",
      "If you use a referral service to tell a friend about our website or refer a service, we may ask for your friend's name and email address and send an invitation to visit our website. Your friend may contact us to request that such communications stop or that related information be removed from our database.",
      "Based on the information you provide, we may send a welcome email to verify your username and password. We may also communicate with you regarding inquiries, requested services and account management.",
      "We may communicate with you through email or telephone in accordance with your preferences. SMS alerts may also be sent for service updates where applicable.",
      "We may supplement information you submit with information from third-party sources, including our group companies and service partners, where necessary to provide our services.",
      "We reserve the right to disclose personally identifiable information when required by law or where we believe disclosure is necessary to protect our rights or comply with a judicial proceeding, court order or legal process."
    ],
  },
  {
    title: "Changing Your Personal Information",
    content: [
      "You can access and modify your personal information by signing in to our website, where such functionality is available.",
      "We will not independently modify information provided by you. However, we recommend updating your personal information whenever changes are necessary.",
      "Where you make a public posting, you may not be able to change or remove it or close your account through the website.",
      "Upon your request, we will close your account and remove your personal information from public view as soon as reasonably possible, subject to account activity and applicable laws.",
      "We may retain personal information from closed accounts where necessary to comply with laws, enforce user agreements, investigate violations, prevent prohibited activities, address security or technical issues, protect rights and safety, respond to third-party claims or take other actions permitted by law."
    ],
  },
  {
    title: "Account Protection",
    content: [
      "Your password is the key to your account. You are solely responsible for activities taking place under your username and for keeping your password secure.",
      "Do not disclose your password to anyone. If you share your password or personal information with others, you are responsible for actions taken under your username.",
      "Sharing your credentials may result in loss of control over your personal information and may expose you to actions taken on your behalf.",
      "If your password has been compromised for any reason, you should immediately change it."
    ],
  },
  {
    title: "Business Transaction",
    content: [
      "If our organisation undergoes a business transition, such as a merger, acquisition by another company or sale of all or part of its assets, your personally identifiable information may be among the assets transferred.",
      "Where your information is transferred as part of such a transaction, we will notify you by email or through a prominent notice on our website for 30 days regarding the change in ownership or control of your personal information."
    ],
  },
  {
    title: "Security",
    content: [
      "The security of your personal information is important to us. We treat personal information as an asset that must be protected.",
      "We use security measures and tools, which may include encryption, passwords and physical security measures, to protect personal information against unauthorised access and disclosure.",
      "However, no method of transmission over the internet or method of electronic storage is completely secure.",
      "Although we strive to use commercially acceptable means to protect your personal information, we cannot guarantee absolute security or guarantee that third parties will not unlawfully intercept or access transmissions or private communications.",
      "Other users may also misuse personal information that you provide. Therefore, while we work to protect your information, we cannot promise that your personal information or private communications will always remain private."
    ],
  },
  {
    title: "Links to Other Sites",
    content: [
      "Our website may contain links to other websites that are not owned or controlled by SVMM, Khapri, Nagpur.",
      "We are not responsible for the privacy practices of such third-party websites.",
      "We encourage you to be aware when leaving our website and to read the privacy statements of every website that collects personally identifiable information.",
      "This Privacy Policy applies only to information collected by SVMM, Khapri, Nagpur and related websites where this statement appears in the footer.",
      "This Policy does not apply to third-party advertisements that may appear on our website. We recommend reviewing the privacy statements of those advertisers."
    ],
  },
  {
    title: "Changes in This Privacy Statement",
    content: [
      "If we decide to change our Privacy Policy, we will post the revised information in this Privacy Statement and other appropriate places so that you remain informed about the information we collect, how we use it and the circumstances in which it may be disclosed.",
      "We reserve the right to modify this Privacy Statement at any time. Please review this page periodically for updates."
    ],
  },
  {
    title: "Disclaimer",
    content: [
      "We do not store or keep credit card data in a location that is accessible through the internet. Once a credit card transaction has been completed, credit card data is moved offline to help ensure that such information is not accessible after completion of the online transaction.",
      "We take reasonable care to ensure that information relating to electronic transfers of money does not fall into unauthorised hands.",
      "To the extent permitted by applicable law, we shall not be liable for loss or damage arising from disclosure, whether inadvertent or otherwise, of information concerning a user's account or online transactions using credit cards or debit cards, including related verification processes or errors, omissions or inaccuracies in information disclosed or used."
    ],
  },
  {
    title: "Contact Us",
    content: [
      "If you have any questions, concerns or suggestions regarding this Privacy Policy, please contact us.",
      "Email: info@svmmkhapri@gmail.com"
    ],
  },
  {
    title: "Fraud Alert",
    content: [
      "We have observed that fake job postings may occasionally be listed online and that non-existent job offers may be sent through email to illegally collect personal information or money from unsuspecting job seekers.",
      "Please note that SVMM, Khapri, Nagpur does not approve of or represent any employer or recruiter sending fraudulent communications. Such communications violate our Terms and Conditions.",
      "SVMM, Khapri, Nagpur is committed to providing the safest possible environment for users to search and apply for jobs and manage their careers."
    ],
  },
  {
    title: "Tips for Suspicious Job Offers, Links or Emails",
    content: [
      "Please follow these precautions when dealing with suspicious job offers, links or emails:",
      "1. Any offer that appears too good to be true should be verified before communicating with the sender.",
      "2. Do not provide identification information unless you are confident that the other party is who they claim to be. You may request a callback number to verify their identity.",
      "3. Be careful when providing credit card or bank information or engaging in monetary transactions. Verify the legitimacy of the employer before proceeding.",
      "4. Do not provide personal information unrelated to work, such as identification numbers, eye colour or marital status, over the phone or online.",
      "5. Be cautious of unsolicited job offers received by email that require advance payments, particularly payments through suspicious financial services, banks or individuals in unrelated countries."
    ],
  },
  {
    title: "Reporting Fraud",
    content: [
      "If you see a questionable job posting or suspect misuse of the SVMM, Khapri, Nagpur website or its brand, please report the suspected fraud to us.",
      "Email: info@svmmkhapri@gmail.com",
      "If you believe you have been a victim of fraud, immediately report the incident to SVMM, Khapri, Nagpur so that appropriate steps can be taken for your safety.",
      "We also encourage you to educate yourself about phishing, spoofing and other forms of internet fraud."
    ],
  },
  {
    title: "What Is Spoofing?",
    content: [
      "Spoof emails usually include fraudulent employment offers or invitations to perform monetary transactions.",
      "These scams are generally directed at a broad audience but may also target users who have included their contact information in their resumes.",
      "Always verify the sender's identity and the legitimacy of any offer before sharing personal information, clicking links or making payments."
    ],
  },
];

export default function PrivacyPolicy() {
  const [currentPage, setCurrentPage] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentSection = privacySections[currentPage];

  const progress = useMemo(
    () => ((currentPage + 1) / privacySections.length) * 100,
    [currentPage]
  );

  const goToPage = (index: number) => {
    setCurrentPage(
      Math.max(0, Math.min(index, privacySections.length - 1))
    );
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-[#F7F8FC] py-8 sm:py-12">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">

        {/* Page heading */}
        <header className="mb-8 text-left">
          {/* <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#101D5C] text-white shadow-lg shadow-blue-950/10">
            <ShieldCheck size={27} />
          </div> */}

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D9580A]">
            Swami Vivekanand Medical Mission
          </p>

          <h1 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] sm:text-4xl lg:text-5xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-3 text-sm leading-7 text-gray-500 sm:text-base">
            Your privacy matters to us. Learn how we collect, use,
            protect and manage your personal information.
          </p>
        </header>

        {/* Privacy highlight */}
        {/* <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#101D5C]">
            <LockKeyhole size={21} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#101D5C]">
              Your information deserves protection
            </h2>
            <p className="mt-1 text-xs leading-6 text-gray-500">
              Review how information is collected, processed, shared and protected
              when you use our website.
            </p>
          </div>
        </div> */}

        {/* Reading progress */}
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-gray-500 sm:text-sm">
              Reading progress
            </span>
            <span className="text-xs font-bold tabular-nums text-[#101D5C] sm:text-sm">
              {currentPage + 1} of {privacySections.length} sections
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
                  <h2 className="text-sm font-bold">Policy contents</h2>
                  <p className="mt-0.5 text-xs text-blue-100">
                    Explore all sections
                  </p>
                </div>
              </div>

              {/* Mobile navigation */}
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
                    {privacySections.map((section, index) => (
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
                {privacySections.map((section, index) => (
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
                  We value the privacy of our visitors.
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <section className="min-w-0 lg:col-span-8 xl:col-span-9">
            <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

              {/* Section header */}
              <div className="border-b border-gray-100 px-5 py-6 sm:px-8 sm:py-8">
                <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D9580A]">
                  <FileText size={15} />
                  Privacy documentation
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
                    {currentPage + 1} / {privacySections.length}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="min-h-[400px] px-5 py-7 sm:px-8 sm:py-9">
                <div className="space-y-6">
                  {currentSection.content.map((paragraph, index) => (
                    <div key={index} className="flex gap-4">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F57C1F]" />
                      <p className="break-words text-sm leading-8 text-gray-600 sm:text-[15px]">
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
                    {privacySections.map((_, index) => (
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
                    disabled={currentPage === privacySections.length - 1}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9580A] px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-orange-900/10 transition hover:bg-[#101D5C] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </article>

            {/* Privacy reminder */}
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 shrink-0 text-[#101D5C]"
                  size={20}
                />
                <p className="text-xs leading-6 text-gray-600">
                  Please contact us if you have questions or concerns
                  about how your personal information is handled.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }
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
