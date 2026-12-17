import BrandLogos from '@/components/brand-logos';

export default function AppLogo() {
    return (
        <>
            <BrandLogos className="-space-x-2 gap-0" logoClassName="size-7" />
            <div className="ml-2 grid min-w-0 flex-1 text-left">
                <span className="truncate text-sm leading-tight font-bold tracking-wide">
                    <span className="text-white">Sulop </span>
                    <span className="text-[#87D39A]">Aqua</span>
                    <span className="text-[#D4A72C]">Map</span>
                </span>
                <span className="mt-1 truncate text-[10px] leading-tight text-[#A5B0A8]">
                    Municipal Water System
                </span>
            </div>
        </>
    );
}
