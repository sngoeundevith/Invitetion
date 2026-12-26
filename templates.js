import { khNum } from './util.js';

export const EVENTS = {
  wedding: {
    label: 'អាពាហ៍ពិពាហ៍', icon: '💍', n1: 'កូនកំលោះ', n2: 'កូនក្រមុំ', joiner: '&',
    f1: 'ឪពុកម្តាយកូនកំលោះ', f2: 'ឪពុកម្តាយកូនក្រមុំ',
    title: 'សូមគោរពអញ្ជើញ ចូលរួមពិធីអាពាហ៍ពិពាហ៍',
    msg: 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ លោក លោកស្រី អ្នកនាង កញ្ញា ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ក្នុងពិធីមង្គលការរបស់កូនប្រុស កូនស្រីយើងខ្ញុំ ដើម្បីជាកិត្តិយសដ៏ឧត្តុង្គឧត្តម។',
    footer: 'សូមអរគុណ ដែលបានចូលរួមអបអរសាទរ'
  },
  engagement: {
    label: 'ភ្ជាប់ពាក្យ', icon: '💐', n1: 'កូនកំលោះ', n2: 'កូនក្រមុំ', joiner: '&',
    f1: 'ឪពុកម្តាយកូនកំលោះ', f2: 'ឪពុកម្តាយកូនក្រមុំ',
    title: 'សូមគោរពអញ្ជើញ ចូលរួមពិធីភ្ជាប់ពាក្យ',
    msg: 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ចូលរួមជាអធិបតី ក្នុងពិធីភ្ជាប់ពាក្យ ដើម្បីជាសិរីមង្គលដល់កូនទាំងពីរ។',
    footer: 'សូមអរគុណចំពោះការចូលរួមរបស់ទាំងអស់គ្នា'
  },
  housewarming: {
    label: 'ឡើងផ្ទះថ្មី', icon: '🏠', n1: 'ម្ចាស់ផ្ទះ', n2: null, joiner: '',
    f1: 'ក្រុមគ្រួសារម្ចាស់ផ្ទះ', f2: null,
    title: 'សូមគោរពអញ្ជើញ ចូលរួមពិធីឡើងផ្ទះថ្មី',
    msg: 'យើងខ្ញុំមានកិត្តិយសសូមអញ្ជើញ ចូលរួមពិធីបុណ្យឡើងផ្ទះថ្មី ដើម្បីជាសិរីមង្គលដល់គ្រួសារយើងខ្ញុំ។',
    footer: 'សូមអរគុណ និងសូមជួបគ្នានៅថ្ងៃពិធី'
  },
  birthday: {
    label: 'ខួបកំណើត', icon: '🎂', n1: 'ឈ្មោះអ្នកកំណើត', n2: null, joiner: '',
    f1: 'ពាក្យស្វាគមន៍ / អាយុ', f2: null,
    title: 'សូមអញ្ជើញចូលរួមពិធីខួបកំណើត',
    msg: 'ខ្ញុំសូមអញ្ជើញមិត្តភក្តិ និងញាតិមិត្ត ចូលរួមអបអរសាទរខួបកំណើតរបស់ខ្ញុំ ជាមួយភាពរីករាយ និងសំណើច។',
    footer: 'សូមអរគុណដែលចែករំលែកក្តីរីករាយជាមួយខ្ញុំ'
  },
  merit: {
    label: 'បុណ្យទាន', icon: '🪷', n1: 'ឈ្មោះបុណ្យ / ម្ចាស់ពិធី', n2: null, joiner: '',
    f1: 'ព័ត៌មានបន្ថែម', f2: null,
    title: 'សូមគោរពអញ្ជើញ ចូលរួមបុណ្យ',
    msg: 'សូមគោរពអញ្ជើញ ពុទ្ធបរិស័ទ ចូលរួមធ្វើបុណ្យ ដើម្បីឧទ្ទិសកុសលដល់បុព្វការីជន និងសព្វសត្វទាំងឡាយ។',
    footer: 'សាធុ សាធុ សាធុ'
  }
};

export const PALETTES = [
  { id: 'gold', label: 'មាស', v: { bg: '#fff8ec', bg2: '#f6e7c8', ink: '#3a2410', accent: '#b8862b', accent2: '#8b1e2d', card: 'rgba(255,252,244,.93)' } },
  { id: 'rose', label: 'ផ្កាឈូក', v: { bg: '#fff1f3', bg2: '#fbd9e0', ink: '#4a2230', accent: '#c4506b', accent2: '#8e2d4a', card: 'rgba(255,248,250,.93)' } },
  { id: 'emerald', label: 'បៃតង', v: { bg: '#f1f8f3', bg2: '#d4eadb', ink: '#17352a', accent: '#2f7d5b', accent2: '#b8923a', card: 'rgba(250,254,251,.93)' } },
  { id: 'navy', label: 'ខៀវងងឹត', v: { bg: '#101a33', bg2: '#1b2a52', ink: '#f4ead2', accent: '#d9b45a', accent2: '#8fa6d9', card: 'rgba(22,34,66,.92)' } },
  { id: 'lilac', label: 'ស្វាយ', v: { bg: '#f6f1fb', bg2: '#e4d6f5', ink: '#2e2247', accent: '#8660c4', accent2: '#c05a8c', card: 'rgba(252,249,255,.93)' } },
  { id: 'sky', label: 'ផ្ទៃមេឃ', v: { bg: '#eef7fd', bg2: '#cfe8f7', ink: '#173048', accent: '#2f86c4', accent2: '#e0a33a', card: 'rgba(248,253,255,.93)' } },
  { id: 'saffron', label: 'លឿងស្លាបព្រះ', v: { bg: '#fff9e8', bg2: '#fde7a8', ink: '#4a2c05', accent: '#d98a07', accent2: '#8a3b0c', card: 'rgba(255,252,240,.93)' } },
  { id: 'noir', label: 'ខ្មៅមាស', v: { bg: '#141414', bg2: '#262626', ink: '#f2e8cf', accent: '#d4a94a', accent2: '#e8d9a8', card: 'rgba(30,30,30,.92)' } }
];
const P = id => PALETTES.find(p => p.id === id).v;

export const HEAD_FONTS = ['Moul', 'Koulen', 'Bokor', 'Moulpali', 'Dangrek', 'Hanuman', 'Siemreap', 'Battambang'];
export const BODY_FONTS = ['Battambang', 'Hanuman', 'Siemreap', 'Kantumruy Pro'];
export const FRAMES = [['none', 'គ្មាន'], ['gold', 'បន្ទាត់មាស'], ['double', 'ពីរជាន់'], ['corners', 'ជ្រុងលម្អ'], ['arch', 'ក្លោងទ្វារ'], ['ornate', 'ឆ្លាក់ខ្មែរ']];
export const ANIMS = [['fade-up', 'រសាត់ឡើង'], ['zoom', 'ពង្រីក'], ['slide', 'រំកិលចូល'], ['flip', 'បត់'], ['blur', 'ស្រអាប់ទៅច្បាស់']];
export const FXS = [['none', 'គ្មាន'], ['petals', 'ផ្កាធ្លាក់ 🌸'], ['hearts', 'បេះដូង ❤'], ['sparkles', 'ផ្កាយភ្លឺ ✦'], ['confetti', 'ក្រដាសពណ៌ 🎉'], ['lotus', 'ឈូក 🪷']];
export const PSTYLES = [['rounded', 'ជ្រុងមូល'], ['polaroid', 'Polaroid'], ['circle', 'រង្វង់'], ['arch', 'ក្លោង'], ['tilt', 'ផ្អៀង']];
export const LAYOUTS = [['carousel', 'ស្លាយអូតូ'], ['grid', 'ក្រឡាចត្រង្គ']];

const mk = (id, event, name, pal, fh, fb, d) => ({
  id, event, name, theme: { ...P(pal), fh, fb },
  defaults: { palette: '', frame: d[0], anim: d[1], fx: d[2], pstyle: d[3], layout: d[4] }
});
export const TEMPLATES = [
  mk('w-gold', 'wedding', 'មាសរាជវង្ស', 'gold', 'Moul', 'Battambang', ['ornate', 'fade-up', 'sparkles', 'rounded', 'carousel']),
  mk('w-rose', 'wedding', 'ផ្កាឈូកទន់ភ្លន់', 'rose', 'Moulpali', 'Siemreap', ['corners', 'blur', 'petals', 'polaroid', 'grid']),
  mk('w-emerald', 'wedding', 'សួនបៃតង', 'emerald', 'Bokor', 'Hanuman', ['arch', 'zoom', 'petals', 'arch', 'carousel']),
  mk('w-navy', 'wedding', 'យប់ខៀវមាស', 'navy', 'Koulen', 'Battambang', ['double', 'fade-up', 'sparkles', 'circle', 'carousel']),
  mk('e-lilac', 'engagement', 'ស្វាយអ្នកស្រី', 'lilac', 'Moulpali', 'Siemreap', ['corners', 'slide', 'hearts', 'tilt', 'grid']),
  mk('e-gold', 'engagement', 'ភ្ជាប់ពាក្យមាស', 'gold', 'Moul', 'Battambang', ['ornate', 'flip', 'lotus', 'rounded', 'carousel']),
  mk('h-sky', 'housewarming', 'ផ្ទះថ្មីសុខសាន្ត', 'sky', 'Koulen', 'Hanuman', ['gold', 'fade-up', 'confetti', 'polaroid', 'grid']),
  mk('h-emerald', 'housewarming', 'សិរីមង្គលផ្ទះ', 'emerald', 'Bokor', 'Battambang', ['double', 'zoom', 'lotus', 'rounded', 'carousel']),
  mk('b-rose', 'birthday', 'កំណើតរីករាយ', 'rose', 'Dangrek', 'Kantumruy Pro', ['gold', 'zoom', 'confetti', 'tilt', 'grid']),
  mk('b-noir', 'birthday', 'ពិធីជប់លៀងយប់', 'noir', 'Koulen', 'Kantumruy Pro', ['double', 'blur', 'sparkles', 'polaroid', 'carousel']),
  mk('m-saffron', 'merit', 'បុណ្យស្លាបព្រះ', 'saffron', 'Moul', 'Battambang', ['ornate', 'fade-up', 'lotus', 'arch', 'carousel']),
  mk('m-sky', 'merit', 'បុណ្យសុខសាន្ត', 'sky', 'Moulpali', 'Siemreap', ['arch', 'blur', 'lotus', 'rounded', 'grid'])
];
const BK = {
  gold: { n: 'មាសរាជវង្ស', gold: '#d4af37', dark: '#aa7c11', cream: '#fffdfa', ink: '#2c2c2c', hi: '#ffdf73', sub: '#f5b65d', link: '#1f3fbf', bg2: '#f6e7c8' },
  rose: { n: 'ផ្កាឈូក', gold: '#c9788a', dark: '#8e3a52', cream: '#fff8f9', ink: '#3a2230', hi: '#ffd6df', sub: '#ffb7c5', link: '#7a2b4a', bg2: '#fbd9e0' },
  emerald: { n: 'បៃតងមាស', gold: '#c9a24a', dark: '#2c6b4f', cream: '#f8fcf9', ink: '#1f3329', hi: '#f2e2a6', sub: '#bfe3cd', link: '#1f5a42', bg2: '#d4eadb' },
  navy: { n: 'ខៀវមាស', gold: '#d9b45a', dark: '#a07a22', cream: '#f7f4ec', ink: '#1b2440', hi: '#ffe9a8', sub: '#cfd9f5', link: '#1d3a8a', bg2: '#dfe5f5' }
};
const BKSETS = { wedding: ['gold', 'rose', 'emerald', 'navy'], engagement: ['gold', 'rose'], housewarming: ['emerald', 'gold'], birthday: ['rose', 'navy'], merit: ['gold', 'emerald'] };
export const bookTheme = (k, fh = 'Moul') => ({ bg: k.cream, bg2: k.bg2 || '#f6e7c8', ink: k.ink, accent: k.gold, accent2: k.dark, card: 'rgba(255,255,255,.92)', gold: k.gold, dark: k.dark, cream: k.cream, hi: k.hi, sub: k.sub, link: k.link, fh, fb: 'Battambang' });
Object.entries(BKSETS).forEach(([ev, ks]) => ks.forEach(key => TEMPLATES.push({
  id: `bk-${ev}-${key}`, event: ev, name: `${BK[key].n} (ទំព័រៗ)`, layout: 'book', theme: bookTheme(BK[key]), defaults: { fx: 'petals' }
})));
export const templatesFor = ev => TEMPLATES.filter(t => t.event === ev || t.event === 'all');
export function registerPacks(list) {
  for (let i = TEMPLATES.length - 1; i >= 0; i--) if (TEMPLATES[i].pack) TEMPLATES.splice(i, 1);
  list.forEach(p => TEMPLATES.push({
    id: 'pk-' + p.id, pack: p.id, event: p.event || 'all', name: (p.name || 'Pack') + ' (ទំព័រៗ)', layout: 'book',
    theme: bookTheme({ gold: p.gold || '#d4af37', dark: p.dark || '#aa7c11', cream: p.cream || '#fffdfa', ink: p.ink || '#2c2c2c', hi: p.hi || '#ffdf73', sub: p.sub || '#f5b65d', link: p.link || '#1f3fbf', bg2: '#f6e7c8' }, p.fh || 'Moul'),
    defaults: { fx: 'petals' }, meta: p
  }));
}
export const tpl = id => TEMPLATES.find(t => t.id === id) || TEMPLATES[0];

export function samplePhotos(n = 6, seedHue = 20) {
  return Array.from({ length: n }, (_, i) => {
    const h1 = (seedHue + i * 37) % 360, h2 = (h1 + 40) % 360;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='800'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${h1},60%,70%)'/><stop offset='1' stop-color='hsl(${h2},55%,45%)'/></linearGradient></defs><rect width='600' height='800' fill='url(#g)'/><circle cx='300' cy='330' r='110' fill='rgba(255,255,255,.35)'/><rect x='170' y='470' width='260' height='260' rx='130' fill='rgba(255,255,255,.28)'/></svg>`;
    return { data: 'data:image/svg+xml;utf8,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29'), order: i };
  });
}
export function sampleInvite(event = 'wedding', template) {
  const ev = EVENTS[event];
  const t = template || TEMPLATES.find(x => x.event === event).id;
  const d = new Date(Date.now() + 45 * 864e5);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const names = {
    wedding: ['សុខា', 'ចន្ទ្រា'], engagement: ['វិសាល', 'ស្រីនាង'], housewarming: ['គ្រួសារ លី', ''],
    birthday: ['ដាលីន', ''], merit: ['បុណ្យកឋិនទាន', '']
  }[event];
  return {
    event, template: t, status: 'approved',
    content: {
      title: ev.title, name1: names[0], name2: names[1], message: ev.msg,
      family1: ev.f1 ? 'លោក ... និង លោកស្រី ...\nរស់នៅ ភ្នំពេញ' : '', family2: ev.f2 ? 'លោក ... និង លោកស្រី ...\nរស់នៅ ខេត្តសៀមរាប' : '',
      date: iso, time: '17:30', venue: 'សណ្ឋាគារ ឧទាហរណ៍', address: 'ផ្លូវលេខ ១២៣ សង្កាត់ ... រាជធានីភ្នំពេញ', mapUrl: 'https://maps.google.com',
      schedule: [{ t: '16:30', x: 'ទទួលភ្ញៀវ' }, { t: '17:30', x: 'ពិធីសូត្រមន្ត' }, { t: '19:00', x: 'ពិសាអាហារ និងកម្សាន្ត' }],
      footer: ev.footer,
      sub: { wedding: 'កូនប្រុស និង កូនស្រី', engagement: 'កូនប្រុស និង កូនស្រី', housewarming: 'សូមអញ្ជើញចូលរួមពិធី', birthday: 'សូមអញ្ជើញចូលរួមអបអរ', merit: 'សូមអញ្ជើញចូលរួមបុណ្យ' }[event],
      guests: 'ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា', lunar: 'ថ្ងៃសុក្រ ១០រោច ខែកត្តិក ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០', invText: '',
      days: [{ title: 'ថ្ងៃព្រហស្បតិ៍ ទី៣', items: [{ t: '15:00', x: 'ពិធីក្រុងពាលី' }, { t: '17:00', x: 'ពិសាអាហារពេលល្ងាច' }] }, { title: 'ថ្ងៃសុក្រ ទី៤', items: [{ t: '07:30', x: 'ជួបជុំភ្ញៀវកិត្តិយស' }, { t: '11:00', x: 'ពិធីសំពះផ្ទឹម' }, { t: '17:00', x: 'ពិសាភោជនាហារពេលល្ងាច' }] }],
      acct: 'ឈ្មោះគណនី ABA : YOUR NAME', thanks: 'វត្តមានដ៏ខ្ពង់ខ្ពស់របស់ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា គឺជាកិត្តិយសដ៏ធំធេង និងជាពរជ័យដ៏ប្រសើរសម្រាប់គ្រួសារយើងខ្ញុំ។',
      contacts: [{ role: 'ទំនាក់ទំនង', name: 'ឈ្មោះ', fb: 'https://facebook.com', tg: 'https://t.me/yourname', phone: '012 345 678' }]
    },
    design: {}, media: { music: '', intro: '', coverVideo: '' }, features: { rsvp: true, wishes: true, countdown: true }
  };
}
