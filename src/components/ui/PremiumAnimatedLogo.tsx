'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { Montserrat } from 'next/font/google';

// Load Montserrat font
const montserrat = Montserrat({
    subsets: ['latin'],
    weight: ['700', '800', '900']
});

interface PremiumAnimatedLogoProps {
    className?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

export function PremiumAnimatedLogo({
    className,
    size = 'md'
}: PremiumAnimatedLogoProps) {
    const pathData = "M287.89,145.49l30.86-18.7c5.58-7,1.46-19.58-5.62-24.48-19.86-11.87-114.41-72.38-125.51-72.87-3.25-.14-6.67,1.51-9.62,2.76-37.25,15.81-108.61,65-117.21,71.66-1.37,1.59-3.55,3.12-4.49,4.95-3.67,7.14-1.67,35.88-1.78,46.1-.16,15.52.05,43.03.08,57.2,0,4.6,2.39,8.35,6.23,11.06,36.78,20.46,74.91,50.56,112.43,68.57,2.96,1.42,7.01,3.68,10.17,4.11,12.71,1.76,37.1-18.1,48.48-24.79,4.93-2.02,1.2,6.63,2.8,7.68.79.57,2.05.04,4.18-.73,9.34-3.38,61.08-34.07,69.37-40.81,3.1-2.52,9.67-7.02,9.56-15.6v-63.4c0-1.9-1.39-3.51-3.27-3.79l-.19-.03c-.82-.12-1.66.04-2.38.46l-76.13,44.8c-4.92,5.91,1.45,32.2-2.37,40.02-1.37,2.82-22.92,14.43-27.6,15.68v-63.57l51.95-31.47c5.63-7.46,4.86-15.24-2.3-21.1-11.66-9.56-92.2-54.13-96.92-60.43l27.32-16.17c14.7,8.5,95.36,57.46,99.66,63.95,4.04,6.09,1.8,11.92,2.28,18.92ZM245.86,225.64c8.8-.1,10.59,6.13,11.27,6.16,2.81.09,16.38-26.65,21.24-30.62,5.63-4.58,10.59-3.8,17.37-5.45l-33.03,52.63c-1.62,2.13-4.01,3.21-6.43,1.6-1.13-5.74-24.71-24.16-10.42-24.32ZM174.36,253.8l-.13-.03c-3.48-.93-6.74-2.48-9.7-4.53-22.15-15.35-54.08-27.49-73.64-43.41-3.57-2.9-5.76-5.39-6.4-10.11-2.4-17.5.26-39,.02-58.07,16.22,7.57,13.48,7.68,14.17,23.54.18,4.17-.71,9.55.03,13.32,1.25,6.35,23.94,16.62,29.93,21.21v-29.82c8.59,6.57,45.72,24.59,45.72,35.31v52.58ZM193.28,136.09c4.67,3.07,19.96,11.06,18.98,16.44-.23,1.29-21.62,12.85-22.93,12.83-5.69-.09-68.71-42.86-84.33-49.69-1.08-2.2.76-3.25,2.35-4.7,1.38-1.25,19.49-13.72,20.73-13.75,3.8-.09,57.65,33.91,65.21,38.88Z";

    const uniqueId = useMemo(() => Math.random().toString(36).substr(2, 9), []);
    const gradientId = `premiumGradient-${uniqueId}`;
    const glowId = `glow-${uniqueId}`;

    const sizeClasses = {
        sm: { container: 'h-8 gap-0.5', icon: 'w-8 h-8', text: 'text-lg' },
        md: { container: 'h-12 gap-1', icon: 'w-12 h-12', text: 'text-2xl' },
        lg: { container: 'h-16 gap-1.5', icon: 'w-16 h-16', text: 'text-3xl' },
        xl: { container: 'h-24 gap-2', icon: 'w-24 h-24', text: 'text-5xl' },
        '2xl': { container: 'h-32 gap-3', icon: 'w-32 h-32', text: 'text-7xl' },
        '3xl': { container: 'h-40 gap-4', icon: 'w-40 h-40', text: 'text-8xl' },
    };

    const currentSize = sizeClasses[size];

    // Animation configuration
    const totalDuration = 16;
    // Times are proportional (0 to 1)
    // 0-4.5s: Draw (4.5/16 ≈ 0.28) - Slower icon
    // 4.5-5s: Text Fade In (0.5/16 ≈ 0.03, so 0.28 to 0.31) - Fast text
    // 5-14.5s: Hold (9.5s) (14.5/16 ≈ 0.90)
    // 14.5-15.5s: Fade Out (1/16 ≈ 0.06, so end at 0.96)
    // 15.5-16s: Reset

    return (
        <div className={`flex items-center ${currentSize.container} ${className}`}>
            {/* Animated Icon */}
            <div className={`relative ${currentSize.icon} flex-shrink-0`}>
                <motion.svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 375.92 328.55"
                    className="w-full h-full"
                    style={{ filter: `drop-shadow(0 0 10px rgba(3,127,210,0.3))` }}
                >
                    <defs>
                        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#037fd2" />
                            <stop offset="50%" stopColor="#0356a8" />
                            <stop offset="100%" stopColor="#0204bf" />
                        </linearGradient>
                        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Background Track - Subtle outline that is always visible */}
                    <path
                        d={pathData}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="opacity-20"
                    />

                    {/* Filling Path */}
                    <motion.path
                        d={pathData}
                        fill="none"
                        stroke={`url(#${gradientId})`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                            filter: `url(#${glowId})`,
                        }}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                            pathLength: [0, 1, 1, 1, 0, 0], // Draw -> Hold -> Undraw/Reset
                            opacity: [0, 1, 1, 1, 0, 0]
                        }}
                        transition={{
                            duration: totalDuration,
                            times: [0, 0.28, 0.90, 0.96, 0.98, 1],
                            ease: "easeInOut",
                            repeat: Infinity,
                        }}
                    />
                </motion.svg>
            </div>

            {/* Fading In Text */}
            <div className={`flex flex-col justify-center overflow-hidden ${montserrat.className}`}>
                <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{
                        opacity: [0, 0, 1, 1, 0, 0],
                        x: [-10, -10, 0, 0, 0, 0]
                    }}
                    transition={{
                        duration: totalDuration,
                        times: [0, 0.28, 0.31, 0.90, 0.96, 1], // Wait for icon -> Fast Fade In -> Hold -> Fade Out
                        ease: "circOut",
                        repeat: Infinity,
                    }}
                >
                    <div className={`font-bold tracking-tighter leading-none ${currentSize.text}`}>
                        <span className="text-slate-700 dark:text-slate-200 uppercase">Chegou</span>
                        <span className="bg-gradient-to-r from-[#037fd2] to-[#0204bf] bg-clip-text text-transparent ml-[0.2em] uppercase">
                            Entrega
                        </span>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
