import type { Metadata } from 'next';
import Link from 'next/link';
import type { Locale } from '@/forms/types';
import { isLocale } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import { Diamond } from '@/components/Ornaments';

export const metadata: Metadata = { title: "Confidențialitate · Basarab's Dance" };

type Section = { h: string; p: string[] };
type Doc = { title: string; updated: string; back: string; sections: Section[] };

const m = SITE.retentionMonths;
const mail = SITE.contactEmail;

const DOCS: Record<Locale, Doc> = {
  ro: {
    title: 'Politica de confidențialitate',
    updated: 'Actualizată: decembrie 2026',
    back: '← Înapoi la formular',
    sections: [
      {
        h: 'Cine prelucrează datele',
        p: [
          `Basarab's Dance („noi”) prelucrează datele pe care le trimiți prin acest formular, în conformitate cu Legea nr. 133/2011 privind protecția datelor cu caracter personal. Ne poți scrie oricând la ${mail}.`,
        ],
      },
      {
        h: 'Ce date colectăm',
        p: [
          'Numele și prenumele, vârsta, numărul de telefon, numele de utilizator Instagram, experiența în dans (ani, stiluri, colective), regiunea în care locuiești, dacă ai transport personal și descrierea pe care o scrii despre tine. Nu colectăm poze, video sau date bancare.',
        ],
      },
      {
        h: 'De ce le folosim',
        p: [
          'Doar pentru organizarea castingului: ca să evaluăm înscrierile, să te contactăm prin SMS sau Instagram cu detaliile castingului și rezultatul lui. Nu trimitem publicitate și nu vindem datele nimănui.',
          'Temeiul prelucrării este consimțământul tău, pe care îl dai bifând căsuța din formular.',
        ],
      },
      {
        h: 'Cine mai are acces',
        p: [
          'Echipa Basarab\'s Dance care organizează castingul și furnizorii tehnici prin care funcționează formularul: Vercel (găzduirea site-ului), Airtable (baza de date, servere în SUA) și sms.md (trimiterea SMS-urilor, Republica Moldova). Aceștia prelucrează datele doar în numele nostru.',
        ],
      },
      {
        h: 'Cât timp le păstrăm',
        p: [
          `Cel mult ${m} luni de la înscriere. Dacă devii membru al colectivului, datele trec în evidența membrilor; altfel le ștergem.`,
        ],
      },
      {
        h: 'Drepturile tale',
        p: [
          `Ai dreptul să afli ce date avem despre tine, să le corectezi, să ceri ștergerea lor și să îți retragi acordul oricând, scriindu-ne la ${mail}. Poți depune și o plângere la Centrul Național pentru Protecția Datelor cu Caracter Personal (datepersonale.md).`,
        ],
      },
      {
        h: 'Minori',
        p: ['Dacă ai sub 18 ani, te rugăm să completezi formularul cu acordul unui părinte sau tutore.'],
      },
    ],
  },
  ru: {
    title: 'Политика конфиденциальности',
    updated: 'Обновлено: декабрь 2026',
    back: '← Назад к форме',
    sections: [
      {
        h: 'Кто обрабатывает данные',
        p: [
          `Basarab's Dance («мы») обрабатывает данные, которые ты отправляешь через эту форму, в соответствии с Законом № 133/2011 о защите персональных данных. Связаться с нами можно по адресу ${mail}.`,
        ],
      },
      {
        h: 'Какие данные мы собираем',
        p: [
          'Имя и фамилия, возраст, номер телефона, имя пользователя в Instagram, танцевальный опыт (годы, стили, коллективы), регион проживания, наличие личного транспорта и описание о себе. Мы не собираем фото, видео или банковские данные.',
        ],
      },
      {
        h: 'Зачем мы их используем',
        p: [
          'Только для организации кастинга: чтобы рассмотреть заявки и связаться с тобой по SMS или в Instagram по поводу деталей и результатов кастинга. Мы не рассылаем рекламу и никому не продаём данные.',
          'Основанием для обработки является твоё согласие, которое ты даёшь, отмечая галочку в форме.',
        ],
      },
      {
        h: 'Кто ещё имеет доступ',
        p: [
          'Команда Basarab\'s Dance, организующая кастинг, и технические поставщики формы: Vercel (хостинг), Airtable (база данных, серверы в США) и sms.md (отправка SMS, Республика Молдова). Они обрабатывают данные только от нашего имени.',
        ],
      },
      {
        h: 'Сколько мы их храним',
        p: [`Не более ${m} месяцев с момента записи. Если ты станешь участником коллектива, данные перейдут в учёт участников; иначе мы их удалим.`],
      },
      {
        h: 'Твои права',
        p: [
          `Ты можешь узнать, какие данные о тебе у нас есть, исправить их, потребовать их удаления и в любой момент отозвать согласие, написав на ${mail}. Также можно подать жалобу в Национальный центр по защите персональных данных (datepersonale.md).`,
        ],
      },
      {
        h: 'Несовершеннолетние',
        p: ['Если тебе меньше 18 лет, заполни форму с согласия родителя или опекуна.'],
      },
    ],
  },
  en: {
    title: 'Privacy policy',
    updated: 'Updated: December 2026',
    back: '← Back to the form',
    sections: [
      {
        h: 'Who processes the data',
        p: [
          `Basarab's Dance ("we") processes the data you send through this form, in line with Moldovan Law no. 133/2011 on personal data protection. You can reach us at ${mail}.`,
        ],
      },
      {
        h: 'What we collect',
        p: [
          'First and last name, age, phone number, Instagram username, dance experience (years, styles, groups), the region you live in, whether you have your own transport, and the description you write about yourself. We do not collect photos, videos or payment data.',
        ],
      },
      {
        h: 'Why we use it',
        p: [
          'Only to run the casting: to review sign-ups and to contact you by SMS or Instagram about the casting details and its result. We send no advertising and sell data to no one.',
          'The legal basis is your consent, given by ticking the box in the form.',
        ],
      },
      {
        h: 'Who else has access',
        p: [
          'The Basarab\'s Dance team running the casting, and the technical providers the form runs on: Vercel (hosting), Airtable (database, servers in the USA) and sms.md (SMS delivery, Republic of Moldova). They process the data only on our behalf.',
        ],
      },
      {
        h: 'How long we keep it',
        p: [`At most ${m} months from sign-up. If you join the company, your data moves to our member records; otherwise we delete it.`],
      },
      {
        h: 'Your rights',
        p: [
          `You may ask what data we hold about you, correct it, have it deleted, and withdraw your consent at any time by writing to ${mail}. You can also complain to the National Center for Personal Data Protection (datepersonale.md).`,
        ],
      },
      {
        h: 'Minors',
        p: ['If you are under 18, please fill in the form with the consent of a parent or guardian.'],
      },
    ],
  },
};

export default async function Privacy({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const locale: Locale = isLocale(lang) ? lang : 'ro';
  const doc = DOCS[locale];
  return (
    <main lang={locale} className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
      <Link href={`/?lang=${locale}`} className="font-nav text-xs uppercase tracking-[0.3em] text-white/40 hover:text-white">
        {doc.back}
      </Link>
      <h1 className="mt-12 font-display font-light leading-none text-white" style={{ fontSize: 'clamp(2.6rem, 7vw, 4.5rem)' }}>
        {doc.title}
      </h1>
      <p className="mt-4 text-sm text-white/30">{doc.updated}</p>
      <div className="mt-14 flex flex-col gap-11">
        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2 className="mb-4 flex items-center gap-3 font-nav text-xs uppercase tracking-[0.3em] text-gold">
              <Diamond size={6} />
              {s.h}
            </h2>
            {s.p.map((p) => (
              <p key={p} className="mb-3 leading-relaxed text-white/60">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
