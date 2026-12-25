// ========= ការកំណត់ដែលអ្នកត្រូវបំពេញ =========
// 1) Firebase Console > Project settings > Your apps > Web app > Config
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  appId: "PASTE_APP_ID"
};

// 2) តម្លៃលំនាំដើម (Admin អាចកែបានក្នុងទំព័រ Admin > ការកំណត់ ដោយមិនចាំបាច់កែឯកសារនេះ)
export const DEFAULTS = {
  brand: "ធៀបឌីជីថល",
  price: 10,                       // តម្លៃក្នុងមួយធៀប (USD)
  payInfo: "ទូទាត់តាម ABA / Wing / ធនាគារណាមួយ រួចផ្ញើរូបបញ្ជាក់មកកាន់ Telegram ឬ Messenger ខាងក្រោម។",
  qr: "",                          // URL រូប QR ទូទាត់ប្រាក់ (ជម្រើស)
  telegram: "https://t.me/sngoeun_devith",
  messenger: "https://m.me/sngoeun.devith"
};
