import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "nav": {
        "home": "Home",
        "services": "Services",
        "products": "Products",
        "supermarket": "Supermarket",
        "portfolio": "Portfolio",
        "blog": "Blog",
        "iptv": "IPTV",
        "myAccount": "My Account",
        "adminPanel": "Admin Panel",
        "login": "Login"
      },
      "home": {
        "heroSubtitle": "Professional website development, custom software, and digital marketing tailored for modern businesses in Bangladesh and worldwide.",
        "getCustomQuote": "Get a Custom Quote",
        "exploreServices": "Explore Services",
        "trustedBy": "Trusted By Our Clients",
        "ourServices": "Our Services",
        "servicesSubtitle": "Comprehensive technology solutions designed to scale your business.",
        "learnMore": "Learn more",
        "service1Title": "Website Development",
        "service1Desc": "Professional websites at affordable and competitive pricing. Optimized for speed and SEO.",
        "service2Title": "Web-Based Software",
        "service2Desc": "Custom business management software, CRM, and robust web applications.",
        "service3Title": "Digital Marketing",
        "service3Desc": "SEO, social media marketing, advertising and online growth solutions.",
        "service4Title": "IPTV Subscription",
        "service4Desc": "Flexible and reliable IPTV subscription packages for high-quality streaming.",
        "trendingProducts": "Trending Products",
        "trendingSubtitle": "Discover our most popular products chosen by hundreds of businesses to scale their operations.",
        "viewAllProducts": "View All Products",
        "whyChooseUs": "Why Choose Whiz Technologies?",
        "whyChooseUsSubtitle": "We provide the best tools and infrastructure to help you succeed in the digital world.",
        "stat1": "Active Stores",
        "stat2": "Uptime",
        "stat3": "Support",
        "stat4": "Products Sold",
        "feat1Title": "Lightning Fast",
        "feat1Desc": "Optimized for speed and performance to ensure the best user experience.",
        "feat2Title": "Secure Platform",
        "feat2Desc": "Bank-grade security protocols to protect your data and transactions.",
        "feat3Title": "Mobile Ready",
        "feat3Desc": "Fully responsive design that looks perfect on all devices.",
        "ctaTitle": "Ready to start your journey?",
        "ctaSubtitle": "Partner with Whiz Technologies to elevate your digital presence and grow online.",
        "ctaBtn": "Get Started Today",
        "heroBadge": "Elevating Digital Experiences",
        "heroTitle1": "Transform Your Business With",
        "heroTitle2": "Next-Gen Software"
      },
      "customOrder": {
        "title": "Start Your Custom Project",
        "subtitle": "Tell us what you need, and we'll build the perfect solution for you.",
        "step1": "What do you need?",
        "step2": "Project Details",
        "step3": "Contact Information",
        "nextStep": "Next Step",
        "back": "Back",
        "submit": "Submit Request",
        "requestReceived": "Request Received!",
        "requestDesc": "Thank you for reaching out. Our team will review your requirements and get back to you with a custom quote shortly.",
        "returnHome": "Return to Home",
        "budgetLabel": "Estimated Budget Range (৳)",
        "budgetSelect": "Select a budget range",
        "detailsLabel": "Detailed Requirements",
        "detailsPlaceholder": "Describe the features and goals of your project...",
        "nameLabel": "Full Name *",
        "emailLabel": "Email Address *",
        "phoneLabel": "Phone / WhatsApp",
        "projectTypes": {
          "Website Development": "Website Development",
          "E-commerce Website": "E-commerce Website",
          "Web Application": "Web Application",
          "Custom Software": "Custom Software",
          "Digital Marketing": "Digital Marketing",
          "Other": "Other"
        }
      },
      "footer": {
        "quickLinks": "Quick Links",
        "services": "Services",
        "contactUs": "Contact Us",
        "copyright": "All rights reserved."
      }
    }
  },
  bn: {
    translation: {
      "nav": {
        "home": "হোম",
        "services": "সার্ভিসসমূহ",
        "products": "প্রোডাক্টস",
        "supermarket": "সুপারমার্কেট",
        "portfolio": "পোর্টফোলিও",
        "blog": "ব্লগ",
        "iptv": "আইপিটিভি",
        "myAccount": "আমার একাউন্ট",
        "adminPanel": "অ্যাডমিন প্যানেল",
        "login": "লগইন"
      },
      "home": {
        "heroSubtitle": "বাংলাদেশ এবং বিশ্বব্যাপী আধুনিক ব্যবসার জন্য প্রফেশনাল ওয়েবসাইট ডেভেলপমেন্ট, কাস্টম সফটওয়্যার এবং ডিজিটাল মার্কেটিং সার্ভিস।",
        "getCustomQuote": "কাস্টম কোটেশন পান",
        "exploreServices": "সার্ভিসসমূহ দেখুন",
        "trustedBy": "আমাদের সম্মানিত ক্লায়েন্টবৃন্দ",
        "ourServices": "আমাদের সার্ভিসসমূহ",
        "servicesSubtitle": "আপনার ব্যবসাকে সমৃদ্ধ করতে আমাদের নির্ভরযোগ্য প্রযুক্তি সমাধান।",
        "learnMore": "আরও জানুন",
        "service1Title": "ওয়েবসাইট ডেভেলপমেন্ট",
        "service1Desc": "সাশ্রয়ী মূল্যে প্রফেশনাল ওয়েবসাইট ডেভেলপমেন্ট। এসইও এবং স্পিড অপটিমাইজড।",
        "service2Title": "কাস্টম সফটওয়্যার",
        "service2Desc": "আপনার ব্যবসার জন্য কাস্টম ম্যানেজমেন্ট সফটওয়্যার, সিআরএম এবং শক্তিশালী ওয়েব অ্যাপ্লিকেশন।",
        "service3Title": "ডিজিটাল মার্কেটিং",
        "service3Desc": "এসইও, সোশ্যাল মিডিয়া মার্কেটিং, বিজ্ঞাপন এবং অনলাইন প্রবৃদ্ধির সমাধান।",
        "service4Title": "আইপিটিভি সাবস্ক্রিপশন",
        "service4Desc": "উচ্চ-মানের স্ট্রিমিংয়ের জন্য নির্ভরযোগ্য আইপিটিভি সাবস্ক্রিপশন প্যাকেজ।",
        "trendingProducts": "জনপ্রিয় প্রোডাক্টস",
        "trendingSubtitle": "শত শত ব্যবসার দৈনন্দিন কার্যক্রম সহজ করতে সাহায্য করছে আমাদের এই প্রোডাক্টগুলো।",
        "viewAllProducts": "সব প্রোডাক্টস দেখুন",
        "whyChooseUs": "কেন Whiz Technologies কে বেছে নেবেন?",
        "whyChooseUsSubtitle": "ডিজিটাল বিশ্বে আপনার সফলতার জন্য আমরা সেরা টুলস এবং ইনফ্রাস্ট্রাকচার প্রদান করি。",
        "stat1": "অ্যাক্টিভ স্টোর",
        "stat2": "আপটাইম",
        "stat3": "সাপোর্ট",
        "stat4": "প্রোডাক্ট বিক্রয়",
        "feat1Title": "বিদ্যুৎ গতির পারফরম্যান্স",
        "feat1Desc": "সেরা ইউজার এক্সপেরিয়েন্স নিশ্চিত করতে স্পিড অপ্টিমাইজড।",
        "feat2Title": "নিরাপদ প্ল্যাটফর্ম",
        "feat2Desc": "আপনার ডেটা ও ট্রানজ্যাকশন সুরক্ষিত রাখতে ব্যাংক-গ্রেড সিকিউরিটি।",
        "feat3Title": "মোবাইল ফ্রেন্ডলি",
        "feat3Desc": "সম্পূর্ণ রেস্পন্সিভ ডিজাইন যা সব ডিভাইসেই চমৎকার দেখায়।",
        "ctaTitle": "আপনার ডিজিটাল যাত্রা শুরু করতে প্রস্তুত?",
        "ctaSubtitle": "আপনার ব্যবসাকে অনলাইনে প্রসারিত করতে Whiz Technologies এর সাথে পার্টনার হোন।",
        "ctaBtn": "আজই শুরু করুন",
        "heroBadge": "আপনার ডিজিটাল অভিজ্ঞতাকে উন্নত করুন",
        "heroTitle1": "আধুনিক সফটওয়্যার দিয়ে",
        "heroTitle2": "আপনার ব্যবসাকে বদলে ফেলুন"
      },
      "customOrder": {
        "title": "আপনার কাস্টম প্রজেক্ট শুরু করুন",
        "subtitle": "আপনার কী প্রয়োজন তা আমাদের জানান, আমরা আপনার জন্য সেরা সমাধানটি তৈরি করব।",
        "step1": "আপনার কী প্রয়োজন?",
        "step2": "প্রজেক্টের বিস্তারিত",
        "step3": "যোগাযোগের তথ্য",
        "nextStep": "পরবর্তী ধাপ",
        "back": "পেছনে যান",
        "submit": "রিকোয়েস্ট সাবমিট করুন",
        "requestReceived": "রিকোয়েস্ট গৃহীত হয়েছে!",
        "requestDesc": "যোগাযোগ করার জন্য ধন্যবাদ। আমাদের টিম আপনার প্রজেক্টটি পর্যালোচনা করে শীঘ্রই একটি কাস্টম কোটেশন নিয়ে আপনার সাথে যোগাযোগ করবে।",
        "returnHome": "হোমে ফিরে যান",
        "budgetLabel": "আনুমানিক বাজেট (৳)",
        "budgetSelect": "বাজেট সিলেক্ট করুন",
        "detailsLabel": "বিস্তারিত রিকোয়ারমেন্ট",
        "detailsPlaceholder": "আপনার প্রজেক্টের ফিচার এবং লক্ষ্যগুলো বর্ণনা করুন...",
        "nameLabel": "সম্পূর্ণ নাম *",
        "emailLabel": "ইমেইল এড্রেস *",
        "phoneLabel": "ফোন / হোয়াটসঅ্যাপ",
        "projectTypes": {
          "Website Development": "ওয়েবসাইট ডেভেলপমেন্ট",
          "E-commerce Website": "ই-কমার্স ওয়েবসাইট",
          "Web Application": "ওয়েব অ্যাপ্লিকেশন",
          "Custom Software": "কাস্টম সফটওয়্যার",
          "Digital Marketing": "ডিজিটাল মার্কেটিং",
          "Other": "অন্যান্য"
        }
      },
      "footer": {
        "quickLinks": "কুইক লিঙ্ক",
        "services": "সার্ভিসসমূহ",
        "contactUs": "যোগাযোগ করুন",
        "copyright": "সর্বস্বত্ব সংরক্ষিত।"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;
