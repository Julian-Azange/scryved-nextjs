import Image from 'next/image';
import { cn } from '@/src/lib/utils';

type FrameProps = {
    src: string;
    alt: string;
    className?: string;
    tone?: 'dark' | 'light';
    domain?: string;
    sizes?: string;
    priority?: boolean;
};

/** Ventana de navegador minimalista con barra de direcciones. */
export function BrowserFrame({ src, alt, className, tone = 'dark', domain, sizes = '(max-width: 768px) 90vw, 50vw', priority }: FrameProps) {
    const dark = tone === 'dark';
    return (
        <div
            className={cn(
                'overflow-hidden rounded-xl md:rounded-2xl border shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]',
                dark ? 'border-white/10 bg-[#111]' : 'border-black/10 bg-white',
                className,
            )}
        >
            <div className={cn('flex items-center gap-3 px-3 h-7 md:h-8 border-b', dark ? 'border-white/5 bg-[#151515]' : 'border-black/5 bg-[#f7f7f7]')}>
                <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#ff5f57]/80" />
                    <span className="w-2 h-2 rounded-full bg-[#febc2e]/80" />
                    <span className="w-2 h-2 rounded-full bg-[#28c840]/80" />
                </div>
                {domain && (
                    <span
                        className={cn(
                            'mx-auto truncate rounded-md px-3 py-0.5 text-[9px] md:text-[10px] font-mono tracking-wide',
                            dark ? 'bg-white/5 text-white/40' : 'bg-black/5 text-black/45',
                        )}
                    >
                        {domain}
                    </span>
                )}
            </div>
            <div className="relative w-full aspect-[16/10]">
                <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
            </div>
        </div>
    );
}

/** Teléfono con bordes redondeados e isla superior. */
export function PhoneFrame({ src, alt, className, sizes = '(max-width: 768px) 30vw, 14vw' }: FrameProps) {
    return (
        <div
            className={cn(
                'relative rounded-[1.6rem] md:rounded-[2rem] bg-[#0b0b0b] p-[5px] md:p-[6px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] ring-1 ring-white/10',
                className,
            )}
        >
            <div className="relative w-full aspect-[9/19.5] overflow-hidden rounded-[1.3rem] md:rounded-[1.6rem] bg-black">
                <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
                <span className="absolute top-1.5 left-1/2 -translate-x-1/2 h-3 md:h-4 w-12 md:w-16 rounded-full bg-black/90" />
            </div>
        </div>
    );
}
