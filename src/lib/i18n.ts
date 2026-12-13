import { LOCALES, type L10n, type Locale } from '@/forms/types';

export const LOCALE_LABEL: Record<Locale, string> = { ro: 'RO', ru: 'RU', en: 'EN' };

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
}

export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}

const UI = {
  next: { ro: 'Mai departe', ru: 'Дальше', en: 'Continue' },
  back: { ro: 'Înapoi', ru: 'Назад', en: 'Back' },
  submit: { ro: 'Trimite înscrierea', ru: 'Отправить заявку', en: 'Send sign-up' },
  sending: { ro: 'Se trimite...', ru: 'Отправляем...', en: 'Sending...' },
  step: { ro: 'Pasul', ru: 'Шаг', en: 'Step' },
  optional: { ro: 'opțional', ru: 'необязательно', en: 'optional' },
  yes: { ro: 'Da', ru: 'Да', en: 'Yes' },
  no: { ro: 'Nu', ru: 'Нет', en: 'No' },
  required: { ro: 'Completează acest câmp.', ru: 'Заполни это поле.', en: 'Please fill this in.' },
  chooseOne: { ro: 'Alege cel puțin o variantă.', ru: 'Выбери хотя бы один вариант.', en: 'Pick at least one.' },
  chooseYesNo: { ro: 'Alege Da sau Nu.', ru: 'Выбери Да или Нет.', en: 'Choose Yes or No.' },
  consentNeeded: { ro: 'Avem nevoie de acordul tău ca să continuăm.', ru: 'Без твоего согласия мы не можем продолжить.', en: 'We need your consent to continue.' },
  tooShort: { ro: 'Mai scrie puțin (minim {n} caractere).', ru: 'Напиши чуть больше (минимум {n} символов).', en: 'Write a bit more (at least {n} characters).' },
  tooLong: { ro: 'Prea lung (maxim {n} caractere).', ru: 'Слишком длинно (максимум {n} символов).', en: 'Too long (at most {n} characters).' },
  numberRange: { ro: 'Introdu un număr între {min} și {max}.', ru: 'Введи число от {min} до {max}.', en: 'Enter a number between {min} and {max}.' },
  phoneInvalid: { ro: 'Numărul nu pare corect. Ex: +373 69 123 456', ru: 'Номер выглядит неверно. Напр.: +373 69 123 456', en: 'That number does not look right. E.g. +373 69 123 456' },
  nameInvalid: { ro: 'Doar litere, spații și cratimă.', ru: 'Только буквы, пробелы и дефис.', en: 'Letters, spaces and hyphens only.' },
  igInvalid: { ro: 'Doar litere, cifre, punct și _ (fără spații).', ru: 'Только буквы, цифры, точка и _ (без пробелов).', en: 'Only letters, digits, dot and _ (no spaces).' },
  errorTitle: { ro: 'Nu am reușit să trimitem', ru: 'Не удалось отправить', en: 'We could not send it' },
  errorText: {
    ro: 'Răspunsurile tale sunt salvate pe acest telefon. Verifică internetul și încearcă din nou.',
    ru: 'Твои ответы сохранены на этом телефоне. Проверь интернет и попробуй ещё раз.',
    en: 'Your answers are saved on this phone. Check your connection and try again.',
  },
  busyTitle: { ro: 'Prea multe înscrieri deodată', ru: 'Слишком много заявок сразу', en: 'Too many sign-ups at once' },
  busyText: {
    ro: 'Răspunsurile tale sunt salvate. Mai încearcă peste un minut.',
    ru: 'Твои ответы сохранены. Попробуй ещё раз через минуту.',
    en: 'Your answers are saved. Please try again in a minute.',
  },
  fatalText: {
    ro: 'Ceva nu a mers din partea noastră. Răspunsurile tale sunt salvate; scrie-ne pe Instagram și te înscriem noi.',
    ru: 'Что-то пошло не так с нашей стороны. Твои ответы сохранены; напиши нам в Instagram, и мы тебя запишем.',
    en: 'Something went wrong on our side. Your answers are saved; write to us on Instagram and we will sign you up.',
  },
  editAnswers: { ro: 'Vezi răspunsurile', ru: 'Посмотреть ответы', en: 'Review answers' },
  retrying: { ro: 'Reîncercăm automat când revine internetul.', ru: 'Повторим автоматически, когда появится интернет.', en: 'We will retry automatically when you are back online.' },
  retry: { ro: 'Încearcă din nou', ru: 'Попробовать снова', en: 'Try again' },
  resumed: { ro: 'Am păstrat ce ai completat data trecută.', ru: 'Мы сохранили то, что ты заполнил(а) в прошлый раз.', en: 'We kept what you filled in last time.' },
  resume: { ro: 'Continuă înscrierea', ru: 'Продолжить запись', en: 'Continue sign-up' },
  startOver: { ro: 'Începe de la zero', ru: 'Начать заново', en: 'Start over' },
  newEntry: { ro: 'Înscrie pe altcineva', ru: 'Записать кого-то ещё', en: 'Sign up someone else' },
  followUs: { ro: 'Până atunci, urmărește-ne pe Instagram', ru: 'А пока — подписывайся на нас в Instagram', en: 'Meanwhile, follow us on Instagram' },
  privacy: { ro: 'Confidențialitate', ru: 'Конфиденциальность', en: 'Privacy' },
} satisfies Record<string, L10n>;

export type UiKey = keyof typeof UI;

export function t(key: UiKey, locale: Locale, vars?: Record<string, string | number>): string {
  const s = UI[key][locale];
  return vars ? fill(s, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, String(v)]))) : s;
}
