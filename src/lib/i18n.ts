import type { Language } from '../types';

export interface Translations {
  brand: string;
  tagline: string;
  navExplore: string;
  navCreateIdentity: string;
  navProfessions: string;
  navHelpCenter: string;
  navDashboard: string;
  navAdmin: string;
  signIn: string;
  signOut: string;
  createAccount: string;
  joinShort: string;
  heroBadge: string;
  heroHeading: string;
  heroSubtext: string;
  searchAnythingLabel: string;
  searchAnythingPlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  useMyLocation: string;
  searchBtn: string;
  filterScope: string;
  scopeAll: string;
  scopeProfession: string;
  scopeSkill: string;
  scopeService: string;
  scopeBusiness: string;
  scopeIndustry: string;
  exploreNetworkTitle: string;
  exploreNetworkSub: string;
  discoverProsTitle: string;
  discoverProsDesc: string;
  discoverProsAction: string;
  discoverBizTitle: string;
  discoverBizDesc: string;
  discoverBizAction: string;
  discoverSkillsTitle: string;
  discoverSkillsDesc: string;
  discoverSkillsAction: string;
  discoverOrgsTitle: string;
  discoverOrgsDesc: string;
  discoverOrgsAction: string;
  guaranteeTitle: string;
  guaranteeDesc: string;
  guaranteeAction: string;
  createIdentityTitle: string;
  createIdentitySub: string;
  joinIndividualTitle: string;
  joinIndividualDesc: string;
  startIndividualBtn: string;
  regBizTitle: string;
  regBizDesc: string;
  regBizBtn: string;
  regOrgTitle: string;
  regOrgDesc: string;
  regOrgBtn: string;
  dynamicProfTitle: string;
  dynamicProfDesc: string;
  dynamicProfBullet1: string;
  dynamicProfBullet2: string;
  dynamicProfBullet3: string;
  searchEmptyTitle: string;
  searchEmptyBody: string;
  footerAbout: string;
  footerContact: string;
  footerHelp: string;
  footerFaq: string;
  footerPrivacy: string;
  footerTerms: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'HUNARMAND',
    tagline: 'Every Profession. Every Skill. Every Place.',
    navExplore: 'Explore',
    navCreateIdentity: 'Create Identity',
    navProfessions: 'Professions',
    navHelpCenter: 'Help Center',
    navDashboard: 'Dashboard',
    navAdmin: 'Admin',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    createAccount: 'Create Account',
    joinShort: 'Join',
    heroBadge: 'Universal Professional Identity & Discovery',
    heroHeading: 'Discover People. Explore Professions. Connect Without Boundaries.',
    heroSubtext:
      'Create your professional identity, showcase your skills, and discover authentic professionals and businesses from anywhere in the world.',
    searchAnythingLabel: 'Search Anything',
    searchAnythingPlaceholder: 'Profession, skill, service, business, or industry',
    locationLabel: 'Location',
    locationPlaceholder: 'Country, city, or area',
    useMyLocation: 'Use My Location',
    searchBtn: 'Search',
    filterScope: 'Filter scope:',
    scopeAll: 'All',
    scopeProfession: 'Profession',
    scopeSkill: 'Skill',
    scopeService: 'Service',
    scopeBusiness: 'Business',
    scopeIndustry: 'Industry',
    exploreNetworkTitle: 'Explore the Network',
    exploreNetworkSub:
      'Discover only authentic, user-published records across occupations, skills, businesses, and organizations worldwide.',
    discoverProsTitle: 'Discover Professionals',
    discoverProsDesc:
      'Find independent professionals, skilled workers, doctors, engineers, teachers, and artisans.',
    discoverProsAction: 'Browse Directory',
    discoverBizTitle: 'Discover Businesses',
    discoverBizDesc: 'Explore shops, companies, clinics, workshops, and registered service providers.',
    discoverBizAction: 'Browse Businesses',
    discoverSkillsTitle: 'Discover Skills',
    discoverSkillsDesc: 'Search user-defined skills, technical crafts, certifications, and specializations.',
    discoverSkillsAction: 'Explore Skills',
    discoverOrgsTitle: 'Organizations & Places',
    discoverOrgsDesc: 'Locate educational institutes, healthcare facilities, nonprofits, and regional hubs.',
    discoverOrgsAction: 'Explore Locations',
    guaranteeTitle: 'No Prepopulated Profiles — Authentic Records Only',
    guaranteeDesc:
      'Every profile, portfolio, service, and review on Hunarmand is created independently by real users. Published records appear in discovery as soon as members publish their identities.',
    guaranteeAction: 'Create Professional Identity',
    createIdentityTitle: 'Create Your Professional Identity',
    createIdentitySub:
      'Start with a clean, empty account and build your profile with modular sections, custom fields, and multiple roles under one account.',
    joinIndividualTitle: 'Join as an Individual',
    joinIndividualDesc:
      'For independent professionals, skilled workers, freelancers, researchers, doctors, engineers, teachers, drivers, and artisans.',
    startIndividualBtn: 'Start Individual Profile',
    regBizTitle: 'Register a Business',
    regBizDesc:
      'For business owners, shopkeepers, agencies, studios, clinics, workshops, and multi-location service companies.',
    regBizBtn: 'Register Business',
    regOrgTitle: 'Register an Organization',
    regOrgDesc:
      'For educational institutes, healthcare facilities, nonprofits, associations, and authorized public institutions.',
    regOrgBtn: 'Register Organization',
    dynamicProfTitle: 'A Universal, User-Defined Profession System',
    dynamicProfDesc:
      'Hunarmand never restricts you to a closed dropdown. Search existing occupations, enter your exact job title, or define a brand-new profession, industry, and category on the spot.',
    dynamicProfBullet1:
      'Add multiple professions, specializations, and custom skills under one identity.',
    dynamicProfBullet2: 'Suggest new categories and industries for platform-wide taxonomy inclusion.',
    dynamicProfBullet3:
      'Verification is earned via document review—new profiles start Unverified by default.',
    searchEmptyTitle: 'No matching professionals are currently listed.',
    searchEmptyBody:
      'No matching professionals are currently listed. You can broaden your search or invite a professional to join Hunarmand.',
    footerAbout: 'About',
    footerContact: 'Contact',
    footerHelp: 'Help Center',
    footerFaq: 'FAQ',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms & Conditions',
  },
  ur: {
    brand: 'ہنرمند',
    tagline: 'ہر پیشہ۔ ہر ہنر۔ ہر جگہ۔',
    navExplore: 'دریافت کریں',
    navCreateIdentity: 'شناخت بنائیں',
    navProfessions: 'پیشے',
    navHelpCenter: 'مدد کا مرکز',
    navDashboard: 'ڈیش بورڈ',
    navAdmin: 'ایڈمن',
    signIn: 'سائن ان',
    signOut: 'سائن آؤٹ',
    createAccount: 'اکاؤنٹ بنائیں',
    joinShort: 'شامل ہوں',
    heroBadge: 'عالمی پیشہ ورانہ شناخت اور دریافت',
    heroHeading: 'لوگوں کو دریافت کریں۔ پیشے تلاش کریں۔ سرحدوں کے بغیر جڑیں۔',
    heroSubtext:
      'اپنی پیشہ ورانہ شناخت بنائیں، اپنی مہارتیں دکھائیں، اور دنیا بھر سے مستند پیشہ ور افراد اور کاروبار دریافت کریں۔',
    searchAnythingLabel: 'کچھ بھی تلاش کریں',
    searchAnythingPlaceholder: 'پیشہ، ہنر، خدمت، کاروبار یا صنعت',
    locationLabel: 'مقام',
    locationPlaceholder: 'ملک، شہر یا علاقہ',
    useMyLocation: 'میرا مقام استعمال کریں',
    searchBtn: 'تلاش کریں',
    filterScope: 'فلٹر دائرہ:',
    scopeAll: 'سب',
    scopeProfession: 'پیشہ',
    scopeSkill: 'مہارت',
    scopeService: 'خدمت',
    scopeBusiness: 'کاروبار',
    scopeIndustry: 'صنعت',
    exploreNetworkTitle: 'نیٹ ورک دریافت کریں',
    exploreNetworkSub:
      'دنیا بھر سے صارفین کے خود شائع کردہ مستند پیشہ ور افراد، کاروبار اور ادارے دریافت کریں۔',
    discoverProsTitle: 'پیشہ ور افراد',
    discoverProsDesc: 'آزاد ماہرین، ہنر مند کاریگر، ڈاکٹرز، انجینئرز، اساتذہ اور ماہرین تلاش کریں۔',
    discoverProsAction: 'ڈائریکٹری دیکھیں',
    discoverBizTitle: 'کاروبار تلاش کریں',
    discoverBizDesc: 'دکانیں، کمپنیاں، کلینکس، ورکشاپس اور رجسٹرڈ سروس فراہم کنندگان۔',
    discoverBizAction: 'کاروبار دیکھیں',
    discoverSkillsTitle: 'مہارتیں تلاش کریں',
    discoverSkillsDesc: 'صارفین کی بیان کردہ تکنیکی مہارتیں، اسناد اور خصوصیات تلاش کریں۔',
    discoverSkillsAction: 'مہارتیں دیکھیں',
    discoverOrgsTitle: 'ادارے اور مقامات',
    discoverOrgsDesc: 'تعلیمی ادارے، صحت کے مراکز، فلاحی تنظیمیں اور علاقائی مراکز تلاش کریں۔',
    discoverOrgsAction: 'مقامات دیکھیں',
    guaranteeTitle: 'کوئی فرضی پروفائل نہیں — صرف حقیقی ریکارڈ',
    guaranteeDesc:
      'ہنرمند پر موجود ہر پروفائل، پورٹ فولیو، خدمت اور رائے حقیقی صارفین خود بناتے ہیں۔',
    guaranteeAction: 'پیشہ ورانہ شناخت بنائیں',
    createIdentityTitle: 'اپنی پیشہ ورانہ شناخت بنائیں',
    createIdentitySub:
      'ایک خالی اکاؤنٹ سے آغاز کریں اور اپنی مرضی کے سیکشنز اور ایک سے زیادہ کردار شامل کریں۔',
    joinIndividualTitle: 'بطور فرد شامل ہوں',
    joinIndividualDesc: 'آزاد پیشہ ور افراد، ہنر مند کاریگر، اساتذہ، ڈاکٹرز، انجینئرز اور فری لانسرز کے لیے۔',
    startIndividualBtn: 'انفرادی پروفائل شروع کریں',
    regBizTitle: 'کاروبار رجسٹر کریں',
    regBizDesc: 'دکانداروں، کمپنیوں، ایجنسیوں، کلینکس اور متعدد برانچز کے مالکان کے لیے۔',
    regBizBtn: 'کاروبار رجسٹر کریں',
    regOrgTitle: 'تنظیم یا ادارہ رجسٹر کریں',
    regOrgDesc: 'تعلیمی اداروں، اسپتالوں، فلاحی تنظیموں اور مستند عوامی اداروں کے لیے۔',
    regOrgBtn: 'ادارہ رجسٹر کریں',
    dynamicProfTitle: 'ہر پیشے کے لیے کھلا اور متحرک نظام',
    dynamicProfDesc:
      'ہنرمند آپ کو کسی محدود فہرست کا پابند نہیں بناتا۔ موجودہ پیشے تلاش کریں یا فوراً نیا پیشہ اور صنعت شامل کریں۔',
    dynamicProfBullet1: 'ایک شناخت کے تحت متعدد پیشے، خصوصیات اور مہارتیں شامل کریں۔',
    dynamicProfBullet2: 'پلیٹ فارم کی درجہ بندی میں نئے زمرے اور صنعتیں تجویز کریں۔',
    dynamicProfBullet3: 'تصدیق صرف دستاویزات کے جائزے کے بعد دی جاتی ہے — نئے پروفائل غیر تصدیق شدہ ہوتے ہیں۔',
    searchEmptyTitle: 'اس وقت کوئی مماثل پیشہ ور فرد درج نہیں ہے۔',
    searchEmptyBody:
      'اس وقت کوئی مماثل پیشہ ور فرد درج نہیں ہے۔ آپ تلاش کو وسیع کر سکتے ہیں یا کسی پیشہ ور فرد کو ہنرمند میں مدعو کر سکتے ہیں۔',
    footerAbout: 'ہمارے بارے میں',
    footerContact: 'رابطہ',
    footerHelp: 'مدد کا مرکز',
    footerFaq: 'عام سوالات',
    footerPrivacy: 'پرائیویسی پالیسی',
    footerTerms: 'شرائط و ضوابط',
  },
};
