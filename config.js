// إعدادات الربط مع Firebase (مشروع almaya-orders)
window.APP_CONFIG = {
  firebase: {
    apiKey: "AIzaSyBpG03nnfx6Ngc_rC8SnKZHoOeZd9NG4vg",
    authDomain: "almaya-orders.firebaseapp.com",
    projectId: "almaya-orders",
    storageBucket: "almaya-orders.firebasestorage.app",
    messagingSenderId: "214571516368",
    appId: "1:214571516368:web:a2cdf52486e2266e76b9d5"
  },
  shopName: "AL-MAYA Hyper Market",
  // لا تغيّر هالسطر بعد ما تبلّش تستعمل التطبيق
  loginDomain: "almaya-staff.app",
  // إشعارات والتطبيق مسكّر: المفتاح العام (مش سري). رابط Cloudflare بينحط من داخل التطبيق: حسابي ← الإشعارات
  push: { vapid: "BEHKtWxnEXLdodbVsUv9QJN-jYQpLqraRkCtq3R0-cWDGC39k9Sd1Sq2sLuEW39b0AgEVYruOU3l2flAPCc87SE" }
};
