import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Diamond } from '@/components/Ornaments';
import { DEFAULT_FORM, FORMS, getForm } from '@/forms';
import type { FormConfig, Locale } from '@/forms/types';
import { isLocale } from '@/lib/i18n';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: "Confidențialitate · Basarab's Dance" };

export function generateStaticParams() {
  return Object.keys(FORMS).map((slug) => ({ slug }));
}

type Section = { h: string; p: string[] };

/* The form's own purpose, data and retention come from its config; the rest is shared. */
function sections(form: FormConfig, locale: Locale): { title: string; updated: string; back: string; sections: Section[] } {
  const mail = SITE.contactEmail;
  const m = form.privacy.retentionMonths;
  const purpose = form.privacy.purpose[locale];
  const data = form.privacy.data[locale];

  if (locale === 'ru')
    return {
      title: 'Политика конфиденциальности',
      updated: 'Обновлено: декабрь 2026',
      back: '← Назад к форме',
      sections: [
        { h: 'Кто обрабатывает данные', p: [`Basarab's Dance («мы») обрабатывает данные, которые ты отправляешь через эту форму, в соответствии с законодательством Республики Молдова о защите персональных данных. Связаться с нами: ${mail}.`] },
        {
          h: 'Какие данные мы собираем',
          p: [
            data,
            'Пока ты заполняешь форму, ответы хранятся только на твоём устройстве (в браузере), чтобы ничего не потерялось; они удаляются после отправки или через 48 часов. Как и любой сайт, сервер технически видит твой IP-адрес; мы используем его только для защиты от злоупотреблений и не храним в базе.',
          ],
        },
        { h: 'Зачем мы их используем', p: [purpose, 'Мы не рассылаем рекламу и никому не продаём данные. Основанием для обработки является твоё согласие, которое ты даёшь, отмечая галочку в форме.'] },
        { h: 'Кто ещё имеет доступ', p: ["Команда Basarab's Dance и технические поставщики формы: Vercel (хостинг), Airtable (база данных, серверы в США) и sms.md (отправка SMS, Республика Молдова). Они обрабатывают данные только от нашего имени."] },
        { h: 'Сколько мы их храним', p: [`Не более ${m} месяцев с момента записи. Если ты станешь участником коллектива, данные перейдут в учёт участников; иначе мы их удалим.`] },
        { h: 'Твои права', p: [`Ты можешь узнать, какие данные о тебе у нас есть, исправить их, потребовать их удаления и в любой момент отозвать согласие, написав на ${mail}. Также можно обратиться в Национальный центр по защите персональных данных (datepersonale.md).`] },
        { h: 'Несовершеннолетние', p: ['Если тебе меньше 18 лет, заполни форму с согласия родителя или опекуна.'] },
      ],
    };

  if (locale === 'en')
    return {
      title: 'Privacy policy',
      updated: 'Updated: December 2026',
      back: '← Back to the form',
      sections: [
        { h: 'Who processes the data', p: [`Basarab's Dance ("we") processes the data you send through this form, in line with the personal data protection law of the Republic of Moldova. You can reach us at ${mail}.`] },
        {
          h: 'What we collect',
          p: [
            data,
            'While you fill in the form, your answers are kept only on your device (in the browser) so nothing gets lost; they are deleted once sent, or after 48 hours. Like any website, the server technically sees your IP address; we use it only to prevent abuse and do not store it in our database.',
          ],
        },
        { h: 'Why we use it', p: [purpose, 'We send no advertising and sell data to no one. The legal basis is your consent, given by ticking the box in the form.'] },
        { h: 'Who else has access', p: ["The Basarab's Dance team and the technical providers the form runs on: Vercel (hosting), Airtable (database, servers in the USA) and sms.md (SMS delivery, Republic of Moldova). They process the data only on our behalf."] },
        { h: 'How long we keep it', p: [`At most ${m} months from sign-up. If you join the company, your data moves to our member records; otherwise we delete it.`] },
        { h: 'Your rights', p: [`You may ask what data we hold about you, correct it, have it deleted, and withdraw your consent at any time by writing to ${mail}. You can also contact the National Center for Personal Data Protection (datepersonale.md).`] },
        { h: 'Minors', p: ['If you are under 18, please fill in the form with the consent of a parent or guardian.'] },
      ],
    };

  return {
    title: 'Politica de confidențialitate',
    updated: 'Actualizată: decembrie 2026',
    back: '← Înapoi la formular',
    sections: [
      { h: 'Cine prelucrează datele', p: [`Basarab's Dance („noi”) prelucrează datele pe care le trimiți prin acest formular, în conformitate cu legislația Republicii Moldova privind protecția datelor cu caracter personal. Ne poți scrie oricând la ${mail}.`] },
      {
        h: 'Ce date colectăm',
        p: [
          data,
          'Cât timp completezi formularul, răspunsurile se păstrează doar pe dispozitivul tău (în browser), ca să nu se piardă; se șterg după trimitere sau după 48 de ore. Ca orice site, serverul vede tehnic adresa ta IP; o folosim doar pentru protecția împotriva abuzurilor și nu o salvăm în baza de date.',
        ],
      },
      { h: 'De ce le folosim', p: [purpose, 'Nu trimitem publicitate și nu vindem datele nimănui. Temeiul prelucrării este consimțământul tău, pe care îl dai bifând căsuța din formular.'] },
      { h: 'Cine mai are acces', p: ["Echipa Basarab's Dance și furnizorii tehnici prin care funcționează formularul: Vercel (găzduirea site-ului), Airtable (baza de date, servere în SUA) și sms.md (trimiterea SMS-urilor, Republica Moldova). Aceștia prelucrează datele doar în numele nostru."] },
      { h: 'Cât timp le păstrăm', p: [`Cel mult ${m} luni de la înscriere. Dacă devii membru al colectivului, datele trec în evidența membrilor; altfel le ștergem.`] },
      { h: 'Drepturile tale', p: [`Ai dreptul să afli ce date avem despre tine, să le corectezi, să ceri ștergerea lor și să îți retragi acordul oricând, scriindu-ne la ${mail}. Te poți adresa și Centrului Național pentru Protecția Datelor cu Caracter Personal (datepersonale.md).`] },
      { h: 'Minori', p: ['Dacă ai sub 18 ani, te rugăm să completezi formularul cu acordul unui părinte sau tutore.'] },
    ],
  };
}

export default async function Privacy({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { slug } = await params;
  const form = getForm(slug);
  if (!form) notFound();
  const { lang } = await searchParams;
  const locale: Locale = isLocale(lang) ? lang : 'ro';
  const doc = sections(form, locale);
  const back = slug === DEFAULT_FORM ? '/' : `/${slug}`;

  return (
    <main lang={locale} className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
      <Link href={`${back}?lang=${locale}`} className="font-nav text-xs uppercase tracking-[0.3em] text-white/40 hover:text-white">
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
