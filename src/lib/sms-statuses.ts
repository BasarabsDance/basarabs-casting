/* Values of the SMS column. No imports: the Airtable setup script loads this file directly. */
export const SMS_STATUSES = ['Trimis', 'Eșuat', 'Număr străin', 'Dublură', 'Limită', 'Neconfigurat'] as const;
export type SmsResult = (typeof SMS_STATUSES)[number];
