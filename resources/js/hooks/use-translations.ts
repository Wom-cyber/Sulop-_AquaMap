import { useSyncExternalStore } from 'react';

import { translate, type Locale } from '@/lib/i18n';

const listeners = new Set<() => void>();

const getLocale = (): Locale => {
    if (typeof window === 'undefined') return 'en';
    return (localStorage.getItem('locale') as Locale) || 'en';
};

let currentLocale = getLocale();

export function useTranslations() {
    const locale = useSyncExternalStore(
        (callback) => {
            listeners.add(callback);
            return () => listeners.delete(callback);
        },
        () => currentLocale,
        () => 'en' as Locale,
    );

    const setLocale = (next: Locale) => {
        currentLocale = next;
        localStorage.setItem('locale', next);
        listeners.forEach((listener) => listener());
    };

    return {
        locale,
        setLocale,
        t: (key: Parameters<typeof translate>[1]) => translate(locale, key),
    };
}
