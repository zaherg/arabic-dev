export const SITE_URL = "https://arabic.dev";

export const arabic_terms = {
    title: "المبرمج العربي",
    description: "مدونة تقنية بالعربية: شروحات ومقالات في البرمجة والبنية التحتية",
    one_min: "دقيقة واحدة",
    two_min: "دقيقتان",
    previous_articles: "المقالات السابقة",
    more_articles: "ارشيف المقالات",
    min: "دقائق",
    minutes: "دقيقة",
    copy: "نسخ",
    byline: "بقلم",
    guest_byline: "مساهمة من",
    guest_article: "مساهمة ضيف",
    guest_note_prefix: "هذا المقال مساهمة من",
    guest_note_cta: "شاركنا أنت أيضاً بمقال",
    copied: "تم النسخ",
    expand: "عرض الكل",
    collapse: "طي",
    last_updated: "آخر تحديث",
    back_to_top: "العودة إلى الأعلى",
    content_license: "المحتوى منشور بموجب رخصة",
    newsletter: {
        // ponytail: empty until a provider is picked, CTA falls back to RSS + Bluesky
        action: "",
        title: "تابع المقالات الجديدة",
        note: "اقرأ المقالات كاملةً فور نشرها في قارئ الخلاصات أو عبر Bluesky.",
        placeholder: "بريدك الإلكتروني",
        button: "اشترك",
        rss: "نسخ رابط RSS",
    },
    contribute_cta: {
        title: "ساهم أو اقترح تصحيحاً",
        note: "وجدت تفصيلاً ناقصاً أو لديك موضوع تقني يستحق الشرح؟ المشروع مفتوح لمساهمات المطورين عبر GitHub.",
        primary: "شارك بمقال",
        secondary: "اقترح موضوعاً أو تصحيحاً",
        issues_url: "https://github.com/zaherg/arabic-dev/issues/new/choose",
    },
    reading_time: "مدة قراءة المقال",
    related_articles: "مقالات ذات صلة",
    faq_heading: "الأسئلة الشائعة",
};

export const post_sections = {
    glossary: {
        label: "المصطلحات",
        title: "مصطلحات تقنية",
        description:
            "شروحات مركّزة للمفاهيم والمصطلحات التقنية الأساسية في البرمجة والبنية التحتية والذكاء الصنعي، مع أمثلة عملية.",
        intro: "شروحات واضحة للمفاهيم التقنية التي تصادفها يومياً في البرمجة والبنية التحتية والذكاء الصنعي، مع توضيح ما تعنيه فعلياً ومتى تستخدمها.",
    },
    tutorials: {
        label: "الشروحات العملية",
        title: "شروحات عملية",
        description:
            "دروس تطبيقية خطوة بخطوة لبناء حلول وأدوات برمجية قابلة للتشغيل، مع شرح الافتراضات والنتائج.",
        intro: "دروس عملية تمشي معك من المشكلة إلى نص برمجي قابل للتشغيل، مع شرح الأسباب والافتراضات خلف كل خطوة.",
    },
    articles: {
        label: "المقالات",
        title: "مقالات وتجارب",
        description: "مقالات وتجارب عملية في تطوير البرمجيات والبنية التحتية وأدوات المطورين.",
        intro: "مقالات وتجارب مستفادة من مشكلات حقيقية في تطوير البرمجيات والبنية التحتية.",
    },
    tools: {
        label: "أدوات المطورين",
        title: "أدوات المطورين",
        description: "مراجعات وشروحات عملية لأدوات المطورين وبيئات العمل اليومية.",
        intro: "شروحات عملية لأدوات يعتمد عليها المطورون في عملهم اليومي وحدود كل أداة.",
    },
} as const;

export type PostSection = keyof typeof post_sections;

export const organizationLd = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: arabic_terms.title,
    alternateName: "arabic.dev",
    url: `${SITE_URL}/`,
    logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/apple-touch-icon.png`,
    },
    sameAs: ["https://github.com/zaherg/arabic-dev", "https://bsky.app/profile/arabic.dev"],
};

export const homepageGraphLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            ...organizationLd,
            foundingDate: "2026",
            founder: {
                "@type": "Person",
                name: "زاهر غيبة",
                url: "https://zaher.dev",
                sameAs: ["https://github.com/zaherg"],
            },
        },
        {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: `${SITE_URL}/`,
            name: arabic_terms.title,
            alternateName: "arabic.dev",
            description: arabic_terms.description,
            inLanguage: "ar",
            publisher: {
                "@id": `${SITE_URL}/#organization`,
            },
        },
    ],
};
