import md1 from "../assets/aboutImages/md1.jpg";
import md2 from "../assets/aboutImages/md2.jpg";
import visaService from "../assets/svgs/serviceSvg/visa.svg";
import ticketService from "../assets/svgs/serviceSvg/ticket.svg";
import jobRecruitment from "../assets/svgs/serviceSvg/hiring.svg";
import type { mdDataProps } from "@/types/componentTypes/aboutTypes";
import type { ContactItem } from "@/types/componentTypes/contactTypes";
import medicalRecruitment from "../assets/svgs/serviceSvg/medical.svg";
import type { PackageProps } from "@/types/componentTypes/packageTypes";
import type { ServiceProps } from "@/types/componentTypes/servicesTypes";
import toursAndTravels from "../assets/svgs/serviceSvg/toursAndTravels.svg";
import medicalRecBanner from "../assets/serviceBanners/medicalRecBanner.jpg";
import type { Route, SEOConfig, statsMapIntrface } from "@/types/commonTypes";
import certificateBanner from "../assets/serviceBanners/certificateBanner.jpg";
import visaServiceBanner from "../assets/serviceBanners/visaServiceBanner.jpg";
import labourSupplyBanner from "../assets/serviceBanners/labourSupplyBanner.jpg";
import type { CallToActionProps } from "@/types/componentTypes/callToActionTypes";
import ticketServiceBanner from "../assets/serviceBanners/ticketServiceBanner.jpg";
import type { ImageGridDataProps } from "@/types/componentTypes/imageGridDataTypes";
import type { dataSelectListItemInterface } from "@/types/componentTypes/chartTypes";
import certificateAttestationService from "../assets/svgs/serviceSvg/certificate.svg";
import webDevelopmentService from "../assets/svgs/serviceSvg/webDev.svg";
import digitalMarketingService from "../assets/svgs/serviceSvg/digitalMarketing.svg";
import webDevBanner from "../assets/serviceBanners/webDevBanner.jpg";
import type {
  navLinkProps,
  SiteUrlConfigProps,
} from "@/types/componentTypes/headerTypes";
import {
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Landmark,
  Mail,
  MapPin,
  Package,
  Phone,
  Users,
  Wallet,
  TrendingUp,
} from "lucide-react";
import type {
  AdminFetchApplicationsReportStatsDataResponse,
  AdminFetchOverviewStatsDataResponse,
  AdminFetchRevenueReportStatsDataResponse,
  AdminFetchUserReportStatsDataResponse,
} from "@/types/apiTypes/adminApiTypes";
import type { RoleType } from "./zod/commonZod";

export const companyName = "SS HR Consultancy";

export const roleValues = ["user", "admin", "staff"] as const;

export const adminRoleValues = ["admin", "staff"] as const;

export const limitedroleValues = ["user", "admin", "staff"] as const;

export const genderValues = ["male", "female", "other"] as const;

export const jobValues = [
  "full-time",
  "part-time",
  "contract",
  "internship",
  "freelance",
] as const;

export const workModeValues = ["onsite", "remote", "hybrid"] as const;

export const paymentMethodValues = [
  "googlepay",
  "banktransfer",
  "cash",
] as const;

export const paymentStatusValues = [
  "fullyPaid",
  "partiallyPaid",
  "pending",
] as const;

export const applicationStatusValues = [
  "applied",
  "cancelledByUser",
  "revewing",
  "rejected",
  "placed",
] as const;

export const roleLoginRoutes: Record<RoleType, string> = {
  admin: "/admin/login",
  staff: "/admin/login",
  user: "/login",
};

// Header compoenent constants
export const siteUrlConfig: SiteUrlConfigProps = {
  home: "/",
  aboutus: "/aboutUs",
  travelpackages: "/toursandtravels",
  contact: "/contact",
  services: "/services",
  signIn: "/login",
  signUp: "/register",
};

export const links: { url: string; text: string }[] = [
  { url: "/user", text: "Dashboard" },
  { url: "/user/jobs", text: "Jobs" },
  { url: "/user/chat", text: "Chat" },
];

export const navLinks: navLinkProps[] = [
  {
    text: "Home",
    href: siteUrlConfig.home,
    content: "default",
    isLink: true,
    isForDesk: true,
    isForMob: true,
  },
  {
    text: "Packages",
    href: siteUrlConfig.travelpackages,
    isLink: true,
    isForDesk: true,
    isForMob: true,
  },
  {
    text: "Web Development",
    href: "/webdevelopment",
    isLink: true,
    isForDesk: true,
    isForMob: true,
  },
  {
    text: "Digital Marketing",
    href: "/digitalmarketing",
    isLink: true,
    isForDesk: true,
    isForMob: true,
  },
  {
    text: "About Us",
    href: siteUrlConfig.aboutus,
    isLink: true,
    isForDesk: true,
    isForMob: true,
  },
  {
    text: "Contact",
    href: siteUrlConfig.contact,
    isLink: true,
    isForDesk: true,
    isForMob: true,
  },
];

export const staticPackages = [
  {
    _id: "pkg-1",
    packageName: "30-Day Dubai Tourist Visa",
    currency: "AED",
    price: 350,
    packageCategory: "visitvisa",
    packageIncludes:
      "• 30 Days Single Entry Visa\n• Medical Insurance Included\n• Fast-track 24-48 hr processing\n• Complete documentation assistance\n• 24/7 travel support in UAE",
  },
  {
    _id: "pkg-2",
    packageName: "60-Day Dubai Tourist Visa",
    currency: "AED",
    price: 650,
    packageCategory: "visitvisa",
    packageIncludes:
      "• 60 Days Single / Multiple Entry\n• Mandatory Health Insurance\n• Priority Embassy clearance\n• Flight itinerary assistance\n• Dedicated relocation coordinator",
  },
  {
    _id: "pkg-3",
    packageName: "Dubai Employment & Residence Visa",
    currency: "AED",
    price: 3500,
    packageCategory: "visa",
    packageIncludes:
      "• 2-Year Residence & Work Visa Guidance\n• Medical fitness test assistance\n• Emirates ID application support\n• Labour contract attestation\n• Entry permit issuance",
  },
  {
    _id: "pkg-4",
    packageName: "Certificate Attestation Package",
    currency: "AED",
    price: 450,
    packageCategory: "general",
    packageIncludes:
      "• Educational, Non-Educational & Commercial Documents\n• Notary, Home Dept & MEA Attestation\n• UAE Embassy verification\n• MOFA (Ministry of Foreign Affairs) stamp\n• Secure doorstep courier service",
  },
  {
    _id: "pkg-5",
    packageName: "Dubai Holiday & Desert Safari Tour",
    currency: "AED",
    price: 1200,
    packageCategory: "general",
    packageIncludes:
      "• 4 Nights / 5 Days Hotel Accommodation\n• Desert Safari with BBQ Dinner\n• Dhow Cruise Marina with buffet\n• Dubai City Tour with Burj Khalifa entry\n• Airport pickup and drop-off",
  },
  {
    _id: "pkg-6",
    packageName: "Investor & Golden Visa Advisory",
    currency: "AED",
    price: 5000,
    packageCategory: "visa",
    packageIncludes:
      "• Complete 10-Year Golden Visa eligibility review\n• Real Estate / Business investor documentation\n• VIP medical and Emirates ID processing\n• Family sponsorship guidance\n• End-to-end legal clearance",
  },
];

export const staticTestimonials = [
  {
    _id: "test-1",
    clientName: "Shafeek Sainudeen",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "Good Service ❤️",
    rating: 5,
  },
  {
    _id: "test-2",
    clientName: "Mahesh Kv",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "Good service",
    rating: 5,
  },
  {
    _id: "test-3",
    clientName: "Naser Hussain",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "Their service is best and price is affordable recommend for others",
    rating: 5,
  },
  {
    _id: "test-4",
    clientName: "Ganga Vs",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "Friendly staff and good service",
    rating: 5,
  },
  {
    _id: "test-5",
    clientName: "Dr.R.Naresh Kumar.",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "Got visa services with them . Recommended..",
    rating: 4,
  },
  {
    _id: "test-6",
    clientName: "Martin S",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "100% honest HR Consultancy in the UAE.Very very genuine approach and real Gentleman.**********",
    rating: 5,
  },
  {
    _id: "test-7",
    clientName: "Fathima sa",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "I had a great experience with SS HR Consultancy Tours and Travels. They were professional, honest, and supportive throughout the entire recruitment process. Their team guided me at every step and helped me secure a job in Dubai smoothly.",
    rating: 5,
  },
  {
    _id: "test-8",
    clientName: "Vinod Pillai",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "SS HR consultancy വളരെ വിശ്വസിക്കാൻ പറ്റുന്ന ഒരു സ്ഥാപനമാണ്. മാനേജ്മെന്റും stafsum വളരെ ഫ്രണ്ട്ലി ആണ്. എന്റെ എക്സ്പീരിയൻസിൽ നിന്നു പറയുന്നതാണ് ദുബായിൽ ഒരു ജോലിക്കായി try ചെയ്യുന്നവർക്ക് ചൂസ് ചെയ്യാൻ പറ്റുന്ന വളരെ വിശ്വസ്തമായ ഒരു സ്ഥാപനമാണ് ss",
    rating: 5,
  },
  {
    _id: "test-9",
    clientName: "Seetha Mohan",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "Excellent and trustworthy service! I always book my flight tickets and arrange my family's UAE visas through this agency. They are very responsive, professional, and always provide prompt assistance. Highly recommended. Thank you for your excellent service!",
    rating: 5,
  },
  {
    _id: "test-10",
    clientName: "Bover Shook",
    designation: "Client of SS HR Tours & Travels",
    testimonial: "The service provided was exceptionally professional, offering thorough information and effective solutions. I highly recommend.",
    rating: 5,
  }
];

// Services component constants
export const services: ServiceProps[] = [
  {
    id: "toursandtravels",
    title: "Tours & Travels",
    description:
      "Comprehensive travel planning and support for your international needs.",
    hoverDescription:
      "Our comprehensive travel services cover everything from flight bookings and hotel arrangements to itinerary planning and travel insurance. We ensure a smooth and stress free journey by handling all the essential details, so you can focus on enjoying your trip. Benefit: End to end travel support for a seamless experience.",
    imageUrl: toursAndTravels,
    href: "#services",

    banner: "",
    bannerTitle: "Plan Memorable Tours With Us",
    showButton: false,
    buttonText: "See More",
    buttonUrl: "/toursandtravels",
    points: [
      "We handle end to end travel arrangements, including flights, accommodations, and local transport, ensuring you have a seamless experience.",
      "Our affordable and flexible packages are tailored to meet the unique needs of families, solo travelers, and business trips.",
      "We provide round the clock customer support to assist you during your journey, no matter where you are.",
      "Each travel plan is carefully designed to match your preferences, ensuring comfort and convenience at every stage.",
      "We take care of all the essential details in advance so you can focus solely on enjoying your trip.",
    ],
    contactText:
      "If you would like to make an enquiry for this service, please contact us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Discover Stress free Tours Around The World",
  },
  {
    id: "visaservice",
    title: "Visa Service",
    description:
      "Fast, reliable visa processing with complete documentation support.",
    hoverDescription:
      "Our specialized team efficiently processes various visa types, ensuring minimal hassle and fast turnaround times. We handle all the necessary documentation and communication with immigration authorities. Benefit: Quick and efficient visa processing.",
    imageUrl: visaService,
    href: "#services",

    banner: visaServiceBanner,
    bannerTitle: "Quick Visa Processing Support Service",
    showButton: false,
    buttonText: "Know More",
    buttonUrl: "/visaservice",
    points: [
      "We manage all visa documentation requirements, ensuring that every detail is accurate and complete.",
      "Our streamlined process guarantees faster visa approvals with minimal delays and rejections.",
      "We handle multiple visa categories, including work, student, tourist, and business visas.",
      "Clients are kept informed at every stage of the process for complete transparency.",
      "Our dedicated support team reduces the stress of visa applications by simplifying complex procedures.",
    ],
    contactText:
      "If you would like to enquire about this service, please reach out to us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Fast And Reliable Visa Processing Support",
  },
  {
    id: "ticketservice",
    title: "Ticket Service",
    description:
      "Affordable and hassle free flight ticket booking for your journeys.",
    hoverDescription:
      "Secure your flights and other transportation with our simple and convenient booking service. We compare prices and options from multiple providers to find the best deals, saving you time and money. Relax and let us handle the details.",
    imageUrl: ticketService,
    href: "#services",

    banner: ticketServiceBanner,
    bannerTitle: "Book Affordable Tickets With Ease",
    showButton: false,
    buttonText: "Learn More",
    buttonUrl: "/ticketservice",
    points: [
      "We compare multiple airlines and providers to secure the best possible fares for your journey.",
      "Our service ensures quick booking confirmations and hassle free payment processes.",
      "Flexible rescheduling and cancellation options are available to suit your changing plans.",
      "We provide assistance with both international and domestic flight bookings for individuals and groups.",
      "Our goal is to save you both time and money while ensuring your travel is stress free.",
    ],
    contactText:
      "If you would like to make an enquiry for ticket booking, please contact us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Book Affordable Tickets Quickly And Easily",
  },
  {
    id: "certificationservice",
    title: "Certificate Attestation",
    description:
      "Hassle free document attestation for smooth international processing.",
    hoverDescription:
      "We provide expert certificate attestation services for a wide range of documents and destinations worldwide. Our experienced team is familiar with the specific requirements of various embassies and consulates, ensuring a smooth and successful attestation process.",
    imageUrl: certificateAttestationService,
    href: "#services",

    banner: certificateBanner,
    bannerTitle: "Reliable Certificate Attestation Services",
    showButton: false,
    buttonText: "Know More",
    buttonUrl: "/certificationservice",
    points: [
      "We provide complete guidance and support for certificate attestation across multiple countries.",
      "Our experienced team ensures compliance with embassy and consulate requirements for smooth processing.",
      "We handle documents with the utmost security and confidentiality throughout the attestation process.",
      "Our systematic approach reduces delays and ensures documents are attested on time.",
      "We manage the attestation process from start to finish, eliminating unnecessary hassle for clients.",
    ],
    contactText:
      "If you would like to enquire about attestation services, please reach out to us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Smooth And Hassle Free Certificate Attestation",
  },
  {
    id: "medicalrecruitservice",
    title: "Medical Recruitment",
    description:
      "Specialized hiring solutions for healthcare professionals across the globe.",
    hoverDescription:
      "We specialize in placing highly skilled medical professionals in rewarding positions within reputable healthcare facilities. Our rigorous screening process ensures we connect the right candidates with the right roles, benefiting both employers and employees.",
    imageUrl: medicalRecruitment,
    href: "#services",

    banner: medicalRecBanner,
    bannerTitle: "Trusted Medical Recruitment Worldwide",
    showButton: false,
    buttonText: "Search More",
    buttonUrl: "/medicalrecruit",
    points: [
      "We connect hospitals and clinics with highly skilled medical professionals from around the world.",
      "Each candidate is screened thoroughly to ensure they meet professional and ethical standards.",
      "Our global recruitment network allows us to fill roles quickly and efficiently across multiple healthcare sectors.",
      "We provide both temporary and permanent staffing solutions depending on employer needs.",
      "Employers benefit from reduced hiring times and access to a pool of qualified professionals.",
    ],
    contactText:
      "If you would like to enquire about medical recruitment, please get in touch.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Trusted Recruitment For Healthcare Professionals",
  },


  {
    id: "jobhuntingvisapackage",
    title: "Job Hunting Visa",
    description: "An all-inclusive package providing visa, accommodation, food, flight tickets, and job searching assistance in Dubai.",
    hoverDescription: "Our Job Hunting Visa package offers everything you need to start your career in the UAE. Enjoy peace of mind with our all-inclusive service covering your visa, comfortable accommodation, daily meals, flight tickets, and expert job searching assistance.",
    imageUrl: jobRecruitment,
    href: "#services",

    banner: labourSupplyBanner,
    bannerTitle: "Secure Your Career in Dubai",
    showButton: false,
    buttonText: "Apply Now",
    buttonUrl: "/jobhunting",
    points: [
      "Comprehensive package including UAE visa, flight tickets, and seamless airport pickup.",
      "Comfortable accommodation and daily food provided throughout your stay.",
      "Expert job searching assistance to help you secure the right employment opportunities.",
      "Available in flexible durations to give you ample time to find your ideal role.",
      "Dedicated support team to guide you through your entire job hunting journey in Dubai."
    ],
    contactText: "If you would like to enquire about our Job Hunting Visa package, please contact us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Start Your Job Hunt in Dubai With Confidence",
  },
  {
    id: "webdevelopment",
    title: "Web Development",
    description:
      "Modern, responsive websites and web applications built to grow your business.",
    hoverDescription:
      "From business websites to custom web applications and e-commerce stores, our development team builds fast, secure and mobile-friendly solutions tailored to your goals. Benefit: A professional online presence that turns visitors into customers.",
    imageUrl: webDevelopmentService,
    href: "#services",

    banner: webDevBanner,
    bannerTitle: "Build A Powerful Online Presence",
    showButton: false,
    buttonText: "Know More",
    buttonUrl: "/webdevelopment",
    points: [
      "We design and develop responsive websites that look great on every device and screen size.",
      "Custom web applications, portals and e-commerce stores built around your business processes.",
      "Fast, secure and SEO-friendly builds using modern technologies and best practices.",
      "Domain, hosting, deployment and ongoing maintenance handled end to end.",
      "Dedicated support to update, improve and scale your website as your business grows.",
    ],
    contactText:
      "If you would like to enquire about web development, please contact us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Websites And Web Apps Built For Growth",
  },
  {
    id: "digitalmarketing",
    title: "Digital Marketing",
    description:
      "Result-driven online marketing to reach more customers and grow your brand.",
    hoverDescription:
      "Our digital marketing team helps you attract, engage and convert customers through SEO, social media marketing, paid advertising and content strategy. Benefit: More visibility, quality leads and measurable growth.",
    imageUrl: digitalMarketingService,
    href: "#services",

    banner: webDevBanner,
    bannerTitle: "Grow Your Brand Online",
    showButton: false,
    buttonText: "Know More",
    buttonUrl: "/digitalmarketing",
    points: [
      "Search engine optimization (SEO) to rank your business higher on Google and drive organic traffic.",
      "Social media marketing and management across Instagram, Facebook, LinkedIn and more.",
      "Targeted paid advertising campaigns on Google and Meta platforms to generate quality leads.",
      "Engaging content creation, branding and creatives that connect with your audience.",
      "Transparent performance tracking and reports so you can see the results of every campaign.",
    ],
    contactText:
      "If you would like to enquire about digital marketing, please contact us.",
    contactUrl: "/contact",
    contactButtonText: "Enquiry",
    heroTitle: "Digital Marketing That Delivers Real Results",
  },
];

const hiddenFromNav = ["toursandtravels", "ticketservice", "cvwritingservice"];
export const navServices = services.filter((s) => !hiddenFromNav.includes(s.id));

// About component constants
export const words: string =
  "Established in 2021, SS Human Resource Consultancy & Tours & Travels has quickly become a leader in providing comprehensive HR and travel solutions. Our experienced team boasts extensive knowledge of the Dubai job market and travel industry. We pride ourselves on delivering personalized service and exceeding client expectations, making us your trusted partner for both career advancement and memorable travel experiences. Today, we also help businesses grow online through web development, mobile app development and digital marketing services.";

// Package compoenent constants
export const packages: PackageProps[] = [
  {
    id: 1,
    name: "Dubai Starter Pack (Men)",
    description:
      "A complete all-in-one package tailored for men, offering comfort, convenience, and hassle-free living during your 2-month stay in Dubai.",
    features: [
      "2 Months Visit Visa",
      "2 Months Accommodation",
      "2 Months Food (Served Twice a Day)",
      "Airport Pickup (Dubai Only)",
      "Metro & Bus Card",
      "Free Wi-Fi",
      "Free Water",
    ],
    price: 100000,
    popular: true,
  },
  {
    id: 2,
    name: "Dubai Starter Pack (Women)",
    description:
      "Designed exclusively for women, this package ensures a safe, comfortable, and worry-free experience while enjoying your 2-month stay in Dubai.",
    features: [
      "2 Months Visit Visa",
      "2 Months Accommodation",
      "2 Months Food (Served Twice a Day)",
      "Airport Pickup (Dubai Only)",
      "Metro & Bus Card",
      "Free Wi-Fi",
      "Free Water",
    ],
    price: 100000,
  },
  {
    id: 3,
    name: "Premium Explorer Pack",
    description:
      "For those who want a little more luxury, this package combines travel essentials with premium comfort and added benefits for a smooth Dubai experience.",
    features: [
      "3 Months Visit Visa",
      "3 Months Premium Accommodation",
      "Daily Meals (Breakfast, Lunch, Dinner)",
      "Airport Pickup & Drop",
      "Metro & Bus Card + Taxi Credits",
      "Free Wi-Fi",
      "Laundry Services",
    ],
    price: 150000,
  },
  {
    id: 4,
    name: "Luxury Elite Pack",
    description:
      "The ultimate all-inclusive package with premium living, unlimited convenience, and exclusive services for a stress-free and luxurious Dubai stay.",
    features: [
      "6 Months Visit Visa",
      "Luxury Hotel Accommodation",
      "All Meals & Beverages",
      "Private Airport Pickup & Drop",
      "Chauffeur Service",
      "Free Wi-Fi & Premium Support",
      "Wellness & Fitness Membership",
    ],
    price: 300000,
  },
];

export const ImageGridData: ImageGridDataProps[] = [
  {
    id: 1,
    imageUrl: "",
    title: "",
    description: "",
    className: "md:col-span-2",
  },
  {
    id: 2,
    imageUrl: "",
    title: "",
    description: "",
    className: "md:col-span-1",
  },
];

// Footer compoenent constants
export const footerData = [
  {
    title: "Social Media",
    links: [
      {
        text: "Instagram",
        href: "https://www.instagram.com/ss__human_resource?igsh=Y2tyNHJ4N2N5dGNy",
      },
      {
        text: "Linkedin",
        href: "https://www.linkedin.com/company/ss-human-resource-consultancy/",
      },
    ],
  },
  {
    title: "Contacts",
    links: [
      { text: "+971 542326583", href: "tel:+971542326583", icon: Phone },
      { text: "+971 542326585", href: "tel:+971542326585", icon: Phone },
      { text: "+971 542326585", href: "tel:+971542326585", icon: Phone },
      { text: "+91 9349714742", href: "tel:+919349714742", icon: Phone },
    ],
  },
];

export const footerPoliciesData = [
  { text: "Privacy Policy", href: "" },
  { text: "Terms of Service", href: "" },
];

export const footerCopyright =
  "© 2026 sshrconsultancy.com All rights reserved";
export const footerAddress =
  "Al Qiyadah Metro Station Exit2, Abu Saif Business Center,\nAl Kazim Building, Entrance B, Dubai, UAE";

// Contact component constants
export const contactData: ContactItem[] = [
    {
    icon: Phone,
    label: "Phone (UAE)",
    value: "+971 542326585",
    href: "#",
  },
  {
    icon: Phone,
    label: "Phone (UAE)",
    value: "+971 542326583",
    href: "#",
  },
  {
    icon: Phone,
    label: "Phone (UAE)",
    value: "+971 542326585",
    href: "#",
  },
  {
    icon: Phone,
    label: "Phone (India)",
    value: "+91 9349714742",
    href: "#",
  },

  {
    icon: Mail,
    label: "Email",
    value: "hr@sshrconsultancy.com",
    href: "hr@sshrconsultancy.com",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "Dubai & India",
  },
];
export const businessHours = "Mon–Sat, 9:00 AM – 6:00 PM";

// CallToAction compoenent constats
export const callToActionData: CallToActionProps = {
  title: "Ready to get started?",
  description:
    "From seamless travel arrangements to visa support, job opportunities, and medical recruitment we provide everything you need for a successful international experience. Let us handle the details so you can focus on your future.",
  buttons: [
    { href: "/register", text: "Get Started", variant: "default" },
    { href: "/toursandtravels", text: "Travel Packages", variant: "outline" },
  ],
};

// Routes
export const userApplicationRoutes: Route[] = [
  {
    path: "visa-status",
    name: "Visa Status",
    roles: ["user"],
  },
  {
    path: "ticket-status",
    name: "Ticket Status",
    roles: ["user"],
  },
  {
    path: "tour-package-status",
    name: "Tour Package Status",
    roles: ["user"],
  },
  {
    path: "job-hunting-package-status",
    name: "Job Hunting Package Status",
    roles: ["user"],
  },
];

export const adminApplicationRoutes: Route[] = [
  {
    path: "super-overview",
    name: "Super Overview",
    roles: ["admin"],
  },
  {
    path: "overview",
    name: "Overview",
    roles: ["admin"],
  },
  {
    path: "enquiries",
    name: "Enquiries",
    roles: ["admin"],
  },
  {
    path: "whatsapp-enquiries",
    name: "Whatsapp Enquiries",
    roles: ["admin"],
  },
  {
    path: "follow-ups",
    name: "Follow Ups",
    roles: ["admin"],
  },
  {
    path: "bills",
    name: "Payments & Review",
    roles: ["admin"],
  },
  {
    path: "reviews",
    name: "Google Reviews",
    roles: ["admin"],
  },

  {
    path: "jobs",
    name: "Jobs",
    roles: ["admin"],
  },
  {
    path: "expenses-and-costs",
    name: "Expenses and Costs",
    roles: ["admin"],
  },
  {
    path: "logs",
    name: "Logs",
    roles: ["admin"],
  },
  {
    path: "platform-leads",
    name: "Platform Leads",
    roles: ["admin"],
  },
  {
    path: "staff-dashboard",
    name: "My Dashboard",
    roles: ["staff"],
  },
  {
    path: "todo-list",
    name: "To-Do List",
    roles: ["admin", "staff"],
  },
  {
    path: "notes",
    name: "Notes",
    roles: ["admin", "staff"],
  },
  {
    path: "telecaller-leads",
    name: "Contact List",
    roles: ["admin", "staff"],
  },
  {
    path: "daily-duties",
    name: "Daily Duties",
    roles: ["admin", "staff"],
  },
  {
    path: "full-stack-solutions",
    name: "Full Stack Solutions",
    roles: ["admin"],
  },
  {
    path: "share-my-apps",
    name: "ShareMyApps",
    roles: ["admin"],
  },
  {
    path: "settings",
    name: "Settings",
    roles: ["admin"],
  },
];

// Chat component shimmer constants
export const shimmerMessages: {
  align: string;
  height: string;
  width: string;
}[] = [
  { align: "end", height: "h-10", width: "w-64" },
  { align: "start", height: "h-24", width: "w-60" },
  { align: "end", height: "h-36", width: "w-72" },
  { align: "start", height: "h-12", width: "w-44" },
  { align: "end", height: "h-14", width: "w-56" },
  { align: "start", height: "h-10", width: "w-60" },
  { align: "end", height: "h-28", width: "w-64" },
  { align: "start", height: "h-32", width: "w-72" },
  { align: "end", height: "h-24", width: "w-56" },
];

// Chart Date Data
export const dateSelectList: dataSelectListItemInterface[] = [
  { value: "7d", content: "Last 7 days" },
  { value: "14d", content: "Last 14 days" },
  { value: "30d", content: "Last month" },
  { value: "60d", content: "Last 2 months" },
  { value: "90d", content: "Last 3 months" },
  { value: "180d", content: "Last 6 months" },
  { value: "365d", content: "Last year" },
];

// report page tabs
export const reportPageTabs = [
  {
    id: "users",
    label: "User Report",
    // weekly: weeklyUsersData,
  },
  {
    id: "applications",
    label: "Application Report",
    // weekly: weeklyApplicationData,
  },
  {
    id: "revenue",
    label: "Revenue Report",
    // weekly: weeklyRevenueData,
  },
];

//  stats card data \\
// ✅ Admin users Stats Map
export const statsMapForAdminUserStats: Array<
  statsMapIntrface<AdminFetchUserReportStatsDataResponse>
> = [
  {
    title: "Total Users",
    key: "totalUsers",
    icon: Users,
  },
  {
    title: "New Users",
    key: "newUsers",
    icon: Users,
  },
  {
    title: "Old Users",
    key: "oldUsers",
    icon: Users,
  },
  {
    title: "Job Applications",
    key: "jobApplications",
    icon: Briefcase,
  },
  {
    title: "Package Used Users",
    key: "packageUsedUsers",
    icon: Package,
  },
];

// ✅ Admin Applications Stats Map
export const statsMapForApplications: Array<
  statsMapIntrface<AdminFetchApplicationsReportStatsDataResponse>
> = [
  {
    title: "Total Applications",
    key: "totalApplications",
    icon: Briefcase,
  },
  {
    title: "Successful Placements",
    key: "successfulPlacements",
    icon: Briefcase,
  },
];

// ✅ Admin Revenue Stats Map
export const statsMapForRevenue: Array<
  statsMapIntrface<AdminFetchRevenueReportStatsDataResponse>
> = [
  {
    title: "Total Revenue",
    key: "totalRevenue",
    icon: Landmark,
    price: true,
  },
  {
    title: "Package Revenue",
    key: "packageRevenue",
    icon: Landmark,
    price: true,
  },
  {
    title: "Hiring Revenue",
    key: "hiringRevenue",
    icon: Landmark,
    price: true,
  },
];

export const statsMapForAdminOverview: Array<
  statsMapIntrface<AdminFetchOverviewStatsDataResponse>
> = [
  {
    title: "Total Users",
    key: "totalUsers",
    icon: Users,
  },
  {
    title: "Total Packages",
    key: "totalPackages",
    icon: Package,
  },
  {
    title: "Jobs Available",
    key: "totalJobsAvailable",
    icon: Briefcase,
  },
  {
    title: "Companies",
    key: "totalCompanies",
    icon: Building2,
  },
  {
    title: "Total Positions",
    key: "totalPostions",
    icon: ClipboardList,
  },
  {
    title: "Applications",
    key: "totalApplications",
    icon: FileText,
  },
];

export const mdData: mdDataProps[] = [
  {
    profileImage: md1,
    name: "Shah Alam",
    quote:
      "I want to make people happy when they travel and work around the world just like my dad.",
  },
  {
    profileImage: md2,
    name: "Shine",
    quote:
      "Our mission is to build opportunities that shape brighter futures for our clients, our partners, and most importantly, for the next generation.",
  },
];

export const achievements: string[] = [
  "Successfully placed 4,000+ candidates globally",
  "Partnered with 50+ leading companies worldwide",
  "Awarded for excellence in overseas recruitment",
  "Launched tech-driven travel & visa solutions",
  "Expanding into multiple industries including IT & tourism",
  "3000+ job recruitments successfully completed",
  "Offering multiple sector services worldwide",
];

// PO BOX accepted countries
export const poBoxCountries = [
  "AE",
  "OM",
  "QA",
  "BH",
  "SA",
  "KW",
  "JO",
  "LB",
  "YE",
];

// Career data constants
export const jobTypeOptions = [
  { label: "Full Time", value: "full-time" },
  { label: "Part Time", value: "part-time" },
  { label: "Contract", value: "contract" },
  { label: "Internship", value: "internship" },
  { label: "Freelance", value: "freelance" },
];

export const workModeOptions = [
  { label: "Onsite", value: "onsite" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
];

export const booleanOptions = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

export const applicationStatusOptions = [
  { label: "Reviewing", value: applicationStatusValues[2] },
  { label: "Rejected", value: applicationStatusValues[3] },
  { label: "Placed", value: applicationStatusValues[4] },
];

export const roleOptions = [
  { label: "Admin", value: "admin" },
];

export const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
];

export const SEO_DATA: Record<string, SEOConfig> = {
  HOME: {
    title: "SS HR Consultancy – Recruitment & Travel Services",
    description:
      "SS HR Consultancy provides global recruitment, travel services, visa assistance, ticketing, and workforce solutions.",
    keywords:
      "ss hr consultancy, recruitment, visa service, travel agency, manpower",
    canonical: "https://sshrconsultancy.com/",
    ogTitle: "SS HR Consultancy",
    ogDescription:
      "Your trusted partner for HR recruitment and travel services.",
  },

  ABOUT_US: {
    title: "About Us – SS HR Consultancy",
    description:
      "Learn about SS HR Consultancy, our mission, values, and professional HR recruitment services.",
    keywords: "about ss hr, hr consultancy, recruitment company",
    canonical: "https://sshrconsultancy.com/about",
    ogTitle: "About SS HR Consultancy",
    ogDescription: "Know more about our mission and recruitment expertise.",
  },

  CONTACT_US: {
    title: "Contact Us – SS HR Consultancy",
    description:
      "Get in touch with SS HR Consultancy for recruitment, workforce solutions, and travel services.",
    keywords: "contact ss hr, hr consultancy contact, recruitment help",
    canonical: "https://sshrconsultancy.com/contact",
    ogTitle: "Contact SS HR Consultancy",
    ogDescription: "Reach out for HR, recruitment, and travel solutions.",
  },

  TOURS_AND_TRAVELS: {
    title: "Tours & Travels – SS HR Consultancy",
    description:
      "Explore world tours, travel packages, visa services, and custom travel planning.",
    keywords: "tours, travel, world tour packages, travel agency, trips",
    canonical: "https://sshrconsultancy.com/toursandtravels",
    ogTitle: "Tours & Travels",
    ogDescription:
      "Plan your perfect journey with our world tour and travel services.",
  },

  VISA_SERVICE: {
    title: "Visa Service – SS HR Consultancy",
    description: "Professional visa processing and documentation services.",
    keywords: "visa service, visa assistance",
    canonical: "https://sshrconsultancy.com/visaservice",
  },

  TICKET_SERVICE: {
    title: "Ticket Booking – SS HR Consultancy",
    description: "Affordable and quick flight ticket booking services.",
    keywords: "ticket booking, flight booking",
    canonical: "https://sshrconsultancy.com/ticketservice",
  },

  CERTIFICATION_SERVICE: {
    title: "Certification Service – SS HR Consultancy",
    description:
      "Attestation, authentication and certificate clearing services.",
    keywords: "certificate attestation",
    canonical: "https://sshrconsultancy.com/certificationservice",
  },

  MEDICAL_RECRUIT: {
    title: "Medical Recruitment – SS HR Consultancy",
    description: "Healthcare and medical staff overseas recruitment services.",
    canonical: "https://sshrconsultancy.com/medicalrecruit",
  },

  CV_WRITING: {
    title: "CV Writing – SS HR Consultancy",
    description: "Professional CV writing to boost your global job chances.",
    canonical: "https://sshrconsultancy.com/cvwriting",
  },

  WEB_DEVELOPMENT: {
    title: "Web Development – SS HR Consultancy",
    description: "Build high-quality websites and apps with our IT team.",
    canonical: "https://sshrconsultancy.com/webdevelopment",
  },

  DIGITAL_MARKETING: {
    title: "Digital Marketing – SS HR Consultancy",
    description: "SEO, social media and paid ads to grow your business online.",
    canonical: "https://sshrconsultancy.com/digitalmarketing",
  },

  JOB_HUNTING: {
    title: "Job Hunting Visa – SS HR Consultancy",
    description: "Your gateway to employment opportunities in Dubai with our specialized visa package.",
    canonical: "https://sshrconsultancy.com/jobhunting",
  },

  REGISTER: {
    title: "Register – SS HR Consultancy",
    description: "Create your account to apply for jobs and services.",
    canonical: "https://sshrconsultancy.com/register",
  },

  LOGIN: {
    title: "Login – SS HR Consultancy",
    description: "Access your account to manage applications and services.",
    canonical: "https://sshrconsultancy.com/login",
  },

  ERROR_404: {
    title: "Page Not Found – SS HR Consultancy",
    description: "The page you are looking for does not exist.",
    canonical: "https://sshrconsultancy.com/404",
  },
};

export const statsMapForPaymentTracking: Array<
  statsMapIntrface<{
    totalPayments: number;
    totalRevenue: number;
    totalPending: number;
  }>
> = [
  {
    title: "Total Payments",
    key: "totalPayments",
    icon: ClipboardList,
  },
  {
    title: "Total Revenue",
    key: "totalRevenue",
    icon: Wallet,
    price: true,
  },
  {
    title: "Total Pending",
    key: "totalPending",
    icon: TrendingUp,
    price: true,
  },
];

export const EXPENSE_CATEGORIES = [
  { label: "Salary", value: "Salary" },
  { label: "Rent", value: "Rent" },
  { label: "Office Supplies", value: "Office Supplies" },
  { label: "Marketing", value: "Marketing" },
  { label: "Travel", value: "Travel" },
  { label: "Maintenance", value: "Maintenance" },
  { label: "Software", value: "Software" },
  { label: "Utilities", value: "Utilities" },
  { label: "Others", value: "Others" },
];

export const PAYMENT_TYPE_CATEGORIES = [
  { label: "Expense", value: "Expense" },
  { label: "Invoice", value: "Invoice" },
  { label: "Receipt", value: "Receipt" },
];
