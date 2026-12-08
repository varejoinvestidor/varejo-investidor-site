/** Institutions are local market references, not a ranking or access recommendation. */
export const institutionLocalesMiddleEast = {
  ar: {
    label: "مؤسسات محلية وإقليمية",
    markets: "أمثلة من السعودية والإمارات وقطر",
    brands: [
      { name: "مصرف الراجحي", domain: "alrajhibank.com.sa", icon: "locale-me/al-rajhi" },
      { name: "بنك الإمارات دبي الوطني", domain: "emiratesnbd.com", icon: "locale-me/emirates-nbd" },
      { name: "بنك قطر الوطني (QNB)", domain: "qnb.com", icon: "locale-me/qnb" },
    ],
  },
  fa: {
    label: "مؤسسات مالی محلی",
    markets: "نمونه‌هایی از ایران؛ بدون اعلام دسترسی یا امکان افتتاح حساب",
    brands: [
      { name: "بانک ملی ایران", domain: "bmi.ir", icon: "locale-me/melli" },
      { name: "بانک ملت", domain: "bankmellat.ir", icon: "locale-me/mellat" },
      { name: "بانک پاسارگاد", domain: "bpi.ir", icon: "locale-me/pasargad" },
    ],
  },
  he: {
    label: "מוסדות פיננסיים מקומיים",
    markets: "דוגמאות מישראל",
    brands: [
      { name: "בנק לאומי", domain: "leumi.co.il", icon: "locale-me/leumi" },
      { name: "בנק הפועלים", domain: "bankhapoalim.co.il", icon: "locale-me/hapoalim" },
      { name: "בנק דיסקונט", domain: "discountbank.co.il", icon: "locale-me/discount" },
    ],
  },
} as const;
