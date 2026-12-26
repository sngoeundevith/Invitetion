// ========= ការកំណត់ដែលអ្នកត្រូវបំពេញ =========
// 1) Firebase Console > Project settings > Your apps > Web app > Config
export const firebaseConfig = {
  apiKey: "AIzaSyCjo8KeHfoxbGlTcT4QO2IwU_8z7kJibj8",
  authDomain: "invitetion.firebaseapp.com",
  projectId: "invitetion",
  storageBucket: "invitetion.firebasestorage.app",
  messagingSenderId: "823246089884",
  appId: "1:823246089884:web:1af98bcbe08f9624b4c759",
  measurementId: "G-X6556NLNHN"
};
// 2) តម្លៃលំនាំដើម (Admin អាចកែបានក្នុងទំព័រ Admin > ការកំណត់ ដោយមិនចាំបាច់កែឯកសារនេះ)
export const DEFAULTS = {
  brand: "ធៀបឌីជីថល",
  price: 10,                       // តម្លៃក្នុងមួយធៀប (USD)
  payInfo: "ទូទាត់តាម ABA / Wing / ធនាគារណាមួយ រួចផ្ញើរូបបញ្ជាក់មកកាន់ Telegram ឬ Messenger ខាងក្រោម។",
  qr: "https://drive.google.com/file/d/10nd2ec4pa1WDq1QYxRlsz6q2zq5S8gN2/view?usp=drive_link",                          // URL រូប QR ទូទាត់ប្រាក់ (ជម្រើស)
  telegram: "https://t.me/sngoeun_devith",
  messenger: "https://m.me/sngoeun.devith"
};
