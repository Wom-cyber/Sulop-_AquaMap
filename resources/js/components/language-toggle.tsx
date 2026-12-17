import { Languages } from 'lucide-react';

import { useTranslations } from '@/hooks/use-translations';

export function LanguageToggle() {
    const { locale, setLocale } = useTranslations();

    return (
        <label className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#D4A72C]/40 bg-card px-3 text-sm font-medium text-card-foreground">
            <Languages className="size-4" aria-hidden="true" />
            <span className="sr-only">Language</span>
            <select aria-label="Language" value={locale} onChange={(event) => setLocale(event.target.value as 'en' | 'fil' | 'bis')} className="bg-transparent outline-none">
                <option value="en">English</option>
                <option value="fil">Filipino</option>
                <option value="bis">Bisaya</option>
            </select>
        </label>
    );
}
