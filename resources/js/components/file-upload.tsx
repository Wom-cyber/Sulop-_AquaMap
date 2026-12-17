import imageCompression from 'browser-image-compression';
import { ImagePlus, X } from 'lucide-react';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function FileUpload({
    name,
    accept = 'image/jpeg,image/png',
    maxSizeMb = 5,
    onFile,
    error,
}: {
    name: string;
    accept?: string;
    maxSizeMb?: number;
    onFile?: (file: File) => void;
    error?: string;
}) {
    const [preview, setPreview] = useState<string | null>(null);
    const [fileName, setFileName] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file?: File) => {
        if (!file) return;
        let selected = file;
        if (file.type.startsWith('image/') && file.size > 1_000_000) {
            selected = await imageCompression(file, {
                maxSizeMB: maxSizeMb,
                maxWidthOrHeight: 1600,
                useWebWorker: true,
            });
        }
        setFileName(selected.name);
        setPreview(URL.createObjectURL(selected));
        if (inputRef.current) {
            const transfer = new DataTransfer();
            transfer.items.add(selected);
            inputRef.current.files = transfer.files;
        }
        onFile?.(selected);
    };

    return (
        <div className="space-y-3">
            <label htmlFor={name} className={cn('flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D4A72C]/50 bg-[#D4A72C]/5 p-5 text-center text-foreground transition hover:border-[#D4A72C] dark:bg-[#202B25]', error && 'border-red-500')}>
                {preview ? (
                    <img src={preview} alt="Selected receipt preview" className="max-h-64 rounded-lg object-contain" />
                ) : (
                    <>
                        <ImagePlus className="size-8 text-sulop-gold-700 dark:text-[#E5BD50]" aria-hidden="true" />
                        <span className="mt-3 font-semibold">Choose receipt image</span>
                        <span className="mt-1 text-sm text-muted-foreground">Camera or gallery · JPG/PNG · max {maxSizeMb} MB</span>
                    </>
                )}
                <input
                    ref={inputRef}
                    id={name}
                    name={name}
                    type="file"
                    accept={accept}
                    capture="environment"
                    className="sr-only"
                    onChange={(event) => void handleFile(event.target.files?.[0])}
                />
            </label>
            {preview && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted px-3 py-2 text-sm">
                    <span className="truncate">{fileName}</span>
                    <Button type="button" variant="ghost" size="sm" aria-label="Remove selected image" onClick={() => { setPreview(null); setFileName(''); }}>
                        <X className="size-4" aria-hidden="true" />
                    </Button>
                </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
    );
}
