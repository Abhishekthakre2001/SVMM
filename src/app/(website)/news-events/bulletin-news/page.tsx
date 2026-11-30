
import { ArrowUpRight, FileText } from "lucide-react";
import { InnerPage } from "@/components/website/sections/inner-page";

const bulletins = [
    {
        id: 1,
        title: "Bulletin – Aug – Sept 2022",
        period: "August – September 2022",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-Aug-Sep.22.pdf",
    },
    {
        id: 2,
        title: "Bulletin – March – July 2022",
        period: "March – July 2022",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-Mar-Jul.22.pdf",
    },
    {
        id: 3,
        title: "Bulletin – Jan – Feb 2022",
        period: "January – February 2022",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-Jan-Feb.22.pdf",
    },
    {
        id: 4,
        title: "Bulletin – Oct – Nov 2021",
        period: "October – November 2021",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-Oct-Nov.21.pdf",
    },
    {
        id: 5,
        title: "Bulletin – September 2021",
        period: "September 2021",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-Sep-21.pdf",
    },
    {
        id: 6,
        title: "Bulletin – August 2021",
        period: "August 2021",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-August-21.pdf",
    },
    {
        id: 7,
        title: "Bulletin – July 2021",
        period: "July 2021",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-july-21.pdf",
    },
    {
        id: 8,
        title: "Bulletin – June 2021",
        period: "June 2021",
        link: "https://web.archive.org/web/20251021105228/http://swamivivekanandmedicalmission.org/wp-content/uploads/2023/04/BULLETIN-JUNE-21.pdf",
    },
];

export default function Bulletin() {
    return (
        <InnerPage
            breadcrumbs={[
                { label: "Home", href: "/" },
                { label: "Education" },
            ]}
        >
            <section className="bg-gray-50 p-2">
                <div className="px-5">

                    {/* Heading */}
                    <div className="mb-10 text-left">
                        <span className="mb-3 inline-block text-sm font-bold uppercase tracking-[3px] text-[#D9580A]">
                            Publications
                        </span>

                        <h2 className="font-[Fraunces] text-3xl font-bold text-[#101D5C] md:text-4xl">
                            Our Bulletins
                        </h2>

                        <p className="mx-auto mt-3 text-gray-600">
                            Read our hospital bulletins to stay informed about our
                            activities, healthcare initiatives and latest updates.
                        </p>
                    </div>

                    {/* Bulletin Cards */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {bulletins.map((bulletin) => (
                            <div
                                key={bulletin.id}
                                className="group rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D9580A]/30 hover:shadow-lg"
                            >
                                {/* Icon */}
                                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#101D5C]/5 text-[#101D5C] transition-colors group-hover:bg-[#D9580A] group-hover:text-white">
                                    <FileText size={28} />
                                </div>

                                {/* Content */}
                                <h3 className="mb-2 font-[Fraunces] text-lg font-bold text-[#101D5C]">
                                    {bulletin.title}
                                </h3>

                                <p className="mb-5 text-sm text-gray-500">
                                    {bulletin.period}
                                </p>

                                {/* PDF Link */}
                                <a
                                    href={bulletin.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm font-bold text-[#D9580A] transition-all hover:gap-3"
                                >
                                    Read Bulletin
                                    <ArrowUpRight size={17} />
                                </a>
                            </div>
                        ))}
                    </div>

                </div>
            </section>
        </InnerPage>

    );
}
