/** Institutions are local market references, not a ranking or access recommendation. */
export const institutionLocalesMiddleEast = {
  ar: {
    label: "مؤسسات محلية وإقليمية",
    markets: "أمثلة من السعودية والإمارات وقطر والكويت",
    brands: [
      { name: "مصرف الراجحي", domain: "alrajhibank.com.sa", icon: "locale-me/al-rajhi" },
      { name: "بنك الإمارات دبي الوطني", domain: "emiratesnbd.com", icon: "locale-me/emirates-nbd" },
      { name: "بنك قطر الوطني (QNB)", domain: "qnb.com", icon: "locale-me/qnb" },
      { name: "بنك الكويت الوطني (NBK)", domain: "nbk.com", icon: "locale-me/nbk" },
      { name: "بنك الرياض", domain: "riyadbank.com", icon: "locale-me/riyad-bank" },
    ],
  },
  fa: {
    label: "مؤسسات مالی محلی",
    markets: "نمونه‌هایی از ایران؛ بدون اعلام دسترسی یا امکان افتتاح حساب",
    brands: [
      { name: "بانک ملی ایران", domain: "bmi.ir", icon: "locale-me/melli" },
      { name: "بانک ملت", domain: "bankmellat.ir", icon: "locale-me/mellat" },
      { name: "بانک پاسارگاد", domain: "bpi.ir", icon: "locale-me/pasargad" },
      { name: "بانک سامان", domain: "sb24.ir", icon: "locale-me/saman" },
      { name: "بانک تجارت", domain: "tejaratbank.ir", icon: "locale-me/tejarat" },
    ],
  },
  he: {
    label: "מוסדות פיננסיים מקומיים",
    markets: "דוגמאות מישראל",
    brands: [
      { name: "בנק לאומי", domain: "leumi.co.il", icon: "locale-me/leumi" },
      { name: "בנק הפועלים", domain: "bankhapoalim.co.il", icon: "locale-me/hapoalim" },
      { name: "בנק דיסקונט", domain: "discountbank.co.il", icon: "locale-me/discount" },
      { name: "בנק מזרחי-טפחות", domain: "mizrahi-tefahot.co.il", icon: "locale-me/mizrahi-tefahot" },
      { name: "בנק ירושלים", domain: "bankjerusalem.co.il", icon: "locale-me/bank-of-jerusalem" },
    ],
  },
} as const;
