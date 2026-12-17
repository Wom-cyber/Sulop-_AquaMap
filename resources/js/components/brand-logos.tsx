type BrandLogosProps = {
    className?: string;
    logoClassName?: string;
};

const logos = [
    {
        src: '/images/sulop-municipal-seal.jpg',
        alt: 'Official seal of the Municipality of Sulop',
    },
    {
        src: '/images/davao-del-sur-state-college-seal.jpg',
        alt: 'Davao del Sur State College seal',
    },
];

export default function BrandLogos({
    className = '',
    logoClassName = 'size-12',
}: BrandLogosProps) {
    return (
        <div className={`flex shrink-0 items-center gap-2 ${className}`}>
            {logos.map((logo) => (
                <img
                    key={logo.src}
                    src={logo.src}
                    alt={logo.alt}
                    className={`rounded-full border border-[#D4A72C]/55 bg-white object-contain shadow-sm ${logoClassName}`}
                />
            ))}
        </div>
    );
}
