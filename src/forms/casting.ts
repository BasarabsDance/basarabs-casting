import type { FormConfig } from './types';

/*
 * Casting registration for new dancers.
 * To make another form: copy this file, change slug / airtableTable / steps,
 * and register it in ./index.ts.
 */
export const casting: FormConfig = {
  slug: 'casting',
  airtableTable: 'Casting',

  meta: {
    title: {
      ro: "Casting · Basarab's Dance",
      ru: "Кастинг · Basarab's Dance",
      en: "Casting · Basarab's Dance",
    },
    description: {
      ro: "Înscrie-te la castingul Basarab's Dance.",
      ru: "Запишись на кастинг Basarab's Dance.",
      en: "Sign up for the Basarab's Dance casting.",
    },
  },

  intro: {
    eyebrow: { ro: 'Casting · Dansatori noi', ru: 'Кастинг · Новые танцоры', en: 'Casting · New dancers' },
    title: { ro: 'Intră în', ru: 'Войди в', en: 'Step into' },
    titleAccent: { ro: 'horă', ru: 'хору', en: 'the circle' },
    text: {
      ro: 'Căutăm oameni care simt dansul ca pe o rădăcină și ca pe o scenă. Spune-ne cine ești, durează cam trei minute.',
      ru: 'Мы ищем тех, для кого танец — и корни, и сцена. Расскажи о себе, это займёт около трёх минут.',
      en: 'We are looking for people who feel dance both as a root and as a stage. Tell us who you are, it takes about three minutes.',
    },
    details: { ro: '19.12.2026 · 11:00–13:00 · Str. Tighina 65', ru: '19.12.2026 · 11:00–13:00 · ул. Тигина 65', en: '19.12.2026 · 11:00–13:00 · Tighina St. 65' },
    cta: { ro: 'Începe înscrierea', ru: 'Начать запись', en: 'Start sign-up' },
    note: {
      ro: 'Răspunsurile se salvează pe telefonul tău până trimiți.',
      ru: 'Ответы сохраняются на твоём телефоне, пока ты не отправишь форму.',
      en: 'Your answers are saved on your phone until you send them.',
    },
  },

  steps: [
    {
      id: 'who',
      ornament: 'rooster',
      accent: '#d42b3a',
      title: { ro: 'Cine ești', ru: 'Кто ты', en: 'Who you are' },
      fields: [
        {
          key: 'firstName',
          personName: true,
          airtable: 'Prenume',
          type: 'text',
          required: true,
          maxLength: 60,
          autoComplete: 'given-name',
          label: { ro: 'Prenume', ru: 'Имя', en: 'First name' },
        },
        {
          key: 'lastName',
          personName: true,
          airtable: 'Nume',
          type: 'text',
          required: true,
          maxLength: 60,
          autoComplete: 'family-name',
          label: { ro: 'Nume', ru: 'Фамилия', en: 'Last name' },
        },
        {
          key: 'age',
          airtable: 'Vârstă',
          type: 'number',
          required: true,
          min: 6,
          max: 80,
          label: { ro: 'Vârsta', ru: 'Возраст', en: 'Age' },
          suffix: { ro: 'ani', ru: 'лет', en: 'years' },
        },
      ],
    },
    {
      id: 'contact',
      ornament: 'vine',
      accent: '#c06080',
      title: { ro: 'Cum te găsim', ru: 'Как тебя найти', en: 'How we reach you' },
      lead: {
        ro: 'Îți trimitem detaliile castingului prin SMS. Verifică numărul de două ori.',
        ru: 'Детали кастинга мы пришлём по SMS. Проверь номер дважды.',
        en: 'We will text you the casting details. Double-check your number.',
      },
      fields: [
        {
          key: 'phone',
          airtable: 'Telefon',
          type: 'phone',
          required: true,
          label: { ro: 'Număr de telefon', ru: 'Номер телефона', en: 'Phone number' },
          placeholder: { ro: '+373 69 123 456', ru: '+373 69 123 456', en: '+373 69 123 456' },
        },
        {
          key: 'instagram',
          airtable: 'Instagram',
          type: 'instagram',
          required: true,
          label: { ro: 'Instagram', ru: 'Instagram', en: 'Instagram' },
          placeholder: { ro: 'username', ru: 'username', en: 'username' },
          hint: {
            ro: 'Dacă SMS-ul nu ajunge, îți scriem aici.',
            ru: 'Если SMS не дойдёт, напишем сюда.',
            en: 'If the SMS does not arrive, we will write to you here.',
          },
        },
      ],
    },
    {
      id: 'dance',
      ornament: 'wheat',
      accent: '#c9a227',
      title: { ro: 'Drumul tău în dans', ru: 'Твой путь в танце', en: 'Your path in dance' },
      fields: [
        {
          key: 'years',
          airtable: 'Ani experiență',
          type: 'number',
          required: true,
          min: 0,
          max: 60,
          label: { ro: 'Ani de experiență', ru: 'Лет опыта', en: 'Years of experience' },
          suffix: { ro: 'ani', ru: 'лет', en: 'years' },
          hint: { ro: 'Abia începi? Scrie 0.', ru: 'Только начинаешь? Напиши 0.', en: 'Just starting? Enter 0.' },
        },
        {
          key: 'styles',
          airtable: 'Stiluri',
          type: 'chips',
          required: true,
          label: { ro: 'Stiluri dansate', ru: 'Стили, которые ты танцевал(а)', en: 'Styles you have danced' },
          options: [
            { value: 'Dans popular', label: { ro: 'Dans popular', ru: 'Народный танец', en: 'Folk dance' } },
            { value: 'Contemporan', label: { ro: 'Contemporan', ru: 'Контемпорари', en: 'Contemporary' } },
            { value: 'Modern / Jazz', label: { ro: 'Modern / Jazz', ru: 'Модерн / Джаз', en: 'Modern / Jazz' } },
            { value: 'Balet clasic', label: { ro: 'Balet clasic', ru: 'Классический балет', en: 'Classical ballet' } },
            { value: 'Dans sportiv', label: { ro: 'Dans sportiv', ru: 'Бальные танцы', en: 'Ballroom' } },
            { value: 'Latino', label: { ro: 'Latino', ru: 'Латино', en: 'Latin' } },
            { value: 'Hip-hop', label: { ro: 'Hip-hop', ru: 'Хип-хоп', en: 'Hip-hop' } },
            { value: 'Breaking', label: { ro: 'Breaking', ru: 'Брейкинг', en: 'Breaking' } },
            { value: 'Afro', label: { ro: 'Afro', ru: 'Афро', en: 'Afro' } },
            { value: 'Fără experiență', label: { ro: 'Încă niciunul', ru: 'Пока никакой', en: 'None yet' } },
          ],
        },
        {
          key: 'otherStyles',
          airtable: 'Alte stiluri',
          type: 'text',
          maxLength: 200,
          label: { ro: 'Alte stiluri', ru: 'Другие стили', en: 'Other styles' },
          placeholder: { ro: 'ex. Tango, Vogue, Dancehall', ru: 'напр. Танго, Вог, Дэнсхолл', en: 'e.g. Tango, Vogue, Dancehall' },
        },
        {
          key: 'groups',
          airtable: 'Unde a dansat',
          type: 'textarea',
          maxLength: 600,
          label: {
            ro: 'Unde ai dansat',
            ru: 'Где ты танцевал(а)',
            en: 'Where you have danced',
          },
          placeholder: {
            ro: 'Cluburi, colective, ansambluri, școli...',
            ru: 'Клубы, коллективы, ансамбли, школы...',
            en: 'Clubs, companies, ensembles, schools...',
          },
        },
      ],
    },
    {
      id: 'logistics',
      ornament: 'flower',
      accent: '#1b7fa0',
      title: { ro: 'De unde vii', ru: 'Откуда ты', en: 'Where you come from' },
      fields: [
        {
          key: 'region',
          airtable: 'Regiune',
          type: 'text',
          required: true,
          maxLength: 120,
          label: { ro: 'Regiunea în care locuiești', ru: 'Где ты живёшь', en: 'Where you live' },
          placeholder: {
            ro: 'ex. Chișinău, Botanica',
            ru: 'напр. Кишинёв, Ботаника',
            en: 'e.g. Chișinău, Botanica',
          },
        },
        {
          key: 'transport',
          airtable: 'Transport personal',
          type: 'yesno',
          required: true,
          label: { ro: 'Ai transport personal?', ru: 'Есть личный транспорт?', en: 'Do you have your own transport?' },
        },
      ],
    },
    {
      id: 'about',
      ornament: 'blossom',
      accent: '#e84555',
      title: { ro: 'Despre tine', ru: 'О тебе', en: 'About you' },
      fields: [
        {
          key: 'about',
          airtable: 'Descriere',
          type: 'textarea',
          required: true,
          minLength: 20,
          maxLength: 1200,
          label: { ro: 'Câteva rânduri despre tine', ru: 'Пара строк о себе', en: 'A few lines about you' },
          placeholder: {
            ro: 'Ce te aduce la noi, ce te mișcă, ce ne-ai arăta pe scenă...',
            ru: 'Что привело тебя к нам, что тебя вдохновляет, что ты бы показал(а) на сцене...',
            en: 'What brings you to us, what moves you, what you would show us on stage...',
          },
        },
        {
          key: 'consent',
          airtable: 'Acord date',
          type: 'consent',
          required: true,
          label: {
            ro: 'Sunt de acord ca Basarab’s Dance să-mi prelucreze datele pentru casting, conform',
            ru: 'Я согласен(на) на обработку моих данных Basarab’s Dance для кастинга, согласно',
            en: 'I agree that Basarab’s Dance may process my data for the casting, as described in the',
          },
          linkText: {
            ro: 'politicii de confidențialitate',
            ru: 'политике конфиденциальности',
            en: 'privacy policy',
          },
        },
      ],
    },
  ],

  success: {
    title: { ro: 'Mulțumim, {firstName}!', ru: 'Спасибо, {firstName}!', en: 'Thank you, {firstName}!' },
    text: {
      ro: 'Înscrierea ta a ajuns la noi. Te așteptăm pe 19 decembrie 2026, între 11:00 și 13:00, pe str. Tighina 65. Îți trimitem detaliile și prin SMS la {phone}.',
      ru: 'Твоя заявка у нас. Ждём тебя 19 декабря 2026 года с 11:00 до 13:00 по адресу ул. Тигина 65. Детали также пришлём по SMS на {phone}.',
      en: 'Your sign-up has reached us. See you on 19 December 2026, 11:00–13:00, at Tighina St. 65. We will also text the details to {phone}.',
    },
    textNoSms: {
      ro: 'Înscrierea ta a ajuns la noi. Te așteptăm pe 19 decembrie 2026, între 11:00 și 13:00, pe str. Tighina 65. Îți scriem pe Instagram dacă se schimbă ceva.',
      ru: 'Твоя заявка у нас. Ждём тебя 19 декабря 2026 года с 11:00 до 13:00 по адресу ул. Тигина 65. Если что-то изменится, напишем в Instagram.',
      en: 'Your sign-up has reached us. See you on 19 December 2026, 11:00–13:00, at Tighina St. 65. We will message you on Instagram if anything changes.',
    },
  },

  sms: {
    ro: "Salut, {firstName}!\n\nÎți mulțumim pentru înscrierea la castingul Basarab's Dance.\n\nTe așteptăm pe 19.12.2026, la ora 10:45, str. Tighina 65. Te rugăm să ai haine de dans, pantofi și, desigur, buna dispoziție.\n\nPe curând!",
    ru: "Привет, {firstName}!\n\nСпасибо за запись на кастинг Basarab's Dance.\n\nЖдём тебя 19.12.2026 в 10:45, ул. Тигина 65. Возьми одежду для танцев, обувь и, конечно, хорошее настроение.\n\nДо встречи!",
    en: "Hi, {firstName}!\n\nThank you for signing up for the Basarab's Dance casting.\n\nWe'll see you on 19.12.2026 at 10:45, 65 Tighina St. Please bring dance clothes, shoes and, of course, a good mood.\n\nSee you soon!",
  },

  statuses: ['Nou', 'Contactat', 'Invitat la casting', 'Acceptat', 'Respins'],

  derivedColumns: [
    { name: 'Nume complet', type: 'singleLineText' },
    { name: 'Link Instagram', type: 'url' },
  ],

  privacy: {
    retentionMonths: 12,
    purpose: {
      ro: 'Doar pentru organizarea castingului: ca să evaluăm înscrierile și să te contactăm prin SMS sau Instagram cu detaliile castingului și rezultatul lui.',
      ru: 'Только для организации кастинга: чтобы рассмотреть заявки и связаться с тобой по SMS или в Instagram по поводу деталей и результатов кастинга.',
      en: 'Only to run the casting: to review sign-ups and to contact you by SMS or Instagram about the casting details and its result.',
    },
    data: {
      ro: 'Numele și prenumele, vârsta, numărul de telefon, numele de utilizator Instagram, experiența în dans (ani, stiluri, colective), regiunea în care locuiești, dacă ai transport personal și descrierea pe care o scrii despre tine.',
      ru: 'Имя и фамилия, возраст, номер телефона, имя пользователя в Instagram, танцевальный опыт (годы, стили, коллективы), регион проживания, наличие личного транспорта и описание о себе.',
      en: 'First and last name, age, phone number, Instagram username, dance experience (years, styles, groups), the region you live in, whether you have your own transport, and the description you write about yourself.',
    },
  },

  derived: (v) => ({
    'Nume complet': `${v.firstName} ${v.lastName}`.trim(),
    'Link Instagram': v.instagram ? `https://instagram.com/${v.instagram}` : undefined,
  }),
};
