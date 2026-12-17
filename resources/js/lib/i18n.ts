import bis from '../../../lang/bis/ui.json';
import en from '../../../lang/en/ui.json';
import fil from '../../../lang/fil/ui.json';

export type Locale = 'en' | 'fil' | 'bis';

const dictionaries = { en, fil, bis };

export function translate(locale: Locale, key: keyof typeof en): string {
    return dictionaries[locale][key] ?? en[key];
}
