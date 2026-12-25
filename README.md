# ធៀបឌីជីថល (Digital Invitation Platform)

ប្រព័ន្ធធៀបអញ្ជើញឌីជីថលសម្រាប់លក់ — គ្មាន build step (HTML + JS ES modules) · Firebase (Auth + Firestore) · deploy លើ Vercel។

## មុខងារ
- គណនីអ្នកប្រើ (អ៊ីមែល+ពាក្យសម្ងាត់ / Google — គ្មាន OTP) និងគណនី Admin
- ម៉ូតធៀប ១២ តាមប្រភេទពិធី៖ មង្គលការ ភ្ជាប់ពាក្យ ឡើងផ្ទះ ខួបកំណើត បុណ្យទាន
- ផ្ទាំងកែ + មើលជាមុនភ្លាមៗ៖ ម៉ូត ពណ៌ ពុម្ពអក្សរ ស៊ុំ ចលនា ម៉ូតលម្អ ស្ទីលរូប តន្ត្រី YouTube វីដេអូបើកឆាក
- រូបថត ១០-២០ សន្លឹក (បង្រួមស្វ័យប្រវត្តិ រក្សាក្នុង Firestore ឥតគិតថ្លៃ)
- ១ គណនី = ១ ធៀប លុះត្រាតែធៀបចាស់ Admin បញ្ជាក់ថាបានបង់ប្រាក់ (រឹតត្បិតដោយ Firestore Rules)
- Link/QR ទាញយកបាន បន្ទាប់ពី Admin អនុម័ត · ផ្ទាំងរង់ចាំមាន Telegram/Messenger
- ភ្ញៀវ៖ RSVP, សៀវភៅជូនពរ, រាប់ថយក្រោយ, ផែនទី, ប្រតិទិន, Link ដាក់ឈ្មោះផ្ទាល់ខ្លួន (?to=ឈ្មោះ)
- Admin៖ អនុម័ត/ស្នើកែ/ដកការអនុម័ត, កំណត់ថាបានបង់, ផ្តល់ធៀបបន្ថែម, តម្លៃ+QR ទូទាត់+ទំនាក់ទំនង

## ដំឡើង (ម្តង)
1. **Firebase Console** → Add project (Spark ឥតគិតថ្លៃ)
2. Build → **Authentication** → Sign-in method → បើក **Email/Password** និង **Google**
3. Build → **Firestore Database** → Create (production mode)
4. Firestore → **Rules** → Copy មាតិកា `firestore.rules` ទៅបិទភ្ជាប់ → **Publish**
5. Project settings → Your apps → Web (`</>`) → Copy `firebaseConfig` ទៅដាក់ក្នុង `js/config.js`
6. Authentication → Settings → **Authorized domains** → បន្ថែមដែន Vercel របស់អ្នក (ឧ. `yourapp.vercel.app`)
7. **Deploy Vercel**៖ ដាក់ folder នេះលើ GitHub ហើយ Import ក្នុង Vercel (Framework: Other, គ្មាន build command) ឬ `npx vercel --prod`
8. **បង្កើត Admin**៖ ចុះឈ្មោះគណនីរបស់អ្នកក្នុងគេហទំព័រ → Firebase Console → Authentication → Users → Copy **UID** → Firestore → Start collection `admins` → Document ID = UID (field អ្វីក៏បាន ឧ. `ok: true`) → ចូលម្តងទៀត នឹងឃើញប៊ូតុង **Admin**
9. Admin → **ការកំណត់**៖ ដាក់តម្លៃ សេចក្តីណែនាំទូទាត់ Link រូប QR ABA និងទំនាក់ទំនង

## លំហូរលក់
អ្នកប្រើចុះឈ្មោះ → បង្កើតធៀប (ឥតគិតថ្លៃសាកល្បងកែ) → ស្នើសុំ Link/QR (ត្រូវមានរូប ១០-២០) → ទូទាត់តាម Telegram/Messenger → Admin ចុច **អនុម័ត** និង **កំណត់ថាបានបង់** → អ្នកប្រើទាញ Link/QR និងអាចបង្កើតធៀបថ្មី។

## កំណត់សម្គាល់ / កម្រិត
- **វីដេអូបើកឆាក**៖ ប្រើ Link YouTube ឬ .mp4 (មិនរក្សាវីដេអូក្នុង Firestore ទេ)។ វាំងនននឹងបើកជានិច្ច។
- **តន្ត្រី**៖ ដំណើរការបន្ទាប់ពីភ្ញៀវចុច «បើកធៀប»។ ប៊ូតុង 🎵 ដើម្បីបិទ/បើក។
- **រូបថត** ក្នុង Firestore៖ ភ្ញៀវម្នាក់បើកធៀបបន្ត ≈ ២០ reads។ Spark = ៥០,០០០ reads/ថ្ងៃ (≈ ២,៥០០ ការបើក/ថ្ងៃ)។ បើលើសត្រូវប្តូរទៅ Blaze ឬ Cloudinary។
- **Preview ពេលចែករំលែក** (រូប/ចំណងជើងក្នុង Telegram/Facebook) មិនទាន់មាន ព្រោះជា SPA។ អាចបន្ថែម Vercel Function ក្រោយ។
- Rules មិនអាចកំណត់ rate-limit RSVP/ពាក្យជូនពរ ដោយ spammers បានទេ។
- Firebase + QR (cdnjs) + YouTube ចាំបាច់មានអ៊ីនធឺណិត។
- `demo.html?e=wedding&t=w-gold` មើលម៉ូតដោយមិនត្រូវការ Firebase។
