'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface AnimatedLogoProps {
    className?: string;
    fillColor?: 'gradient' | 'white' | 'brand';
    animated?: boolean;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

export function AnimatedLogo({
    className,
    fillColor = 'gradient',
    animated = true,
    size = 'md'
}: AnimatedLogoProps) {
    const pathData = "M287.89,145.49l30.86-18.7c5.58-7,1.46-19.58-5.62-24.48-19.86-11.87-114.41-72.38-125.51-72.87-3.25-.14-6.67,1.51-9.62,2.76-37.25,15.81-108.61,65-117.21,71.66-1.37,1.59-3.55,3.12-4.49,4.95-3.67,7.14-1.67,35.88-1.78,46.1-.16,15.52.05,43.03.08,57.2,0,4.6,2.39,8.35,6.23,11.06,36.78,20.46,74.91,50.56,112.43,68.57,2.96,1.42,7.01,3.68,10.17,4.11,12.71,1.76,37.1-18.1,48.48-24.79,4.93-2.02,1.2,6.63,2.8,7.68.79.57,2.05.04,4.18-.73,9.34-3.38,61.08-34.07,69.37-40.81,3.1-2.52,9.67-7.02,9.56-15.6v-63.4c0-1.9-1.39-3.51-3.27-3.79l-.19-.03c-.82-.12-1.66.04-2.38.46l-76.13,44.8c-4.92,5.91,1.45,32.2-2.37,40.02-1.37,2.82-22.92,14.43-27.6,15.68v-63.57l51.95-31.47c5.63-7.46,4.86-15.24-2.3-21.1-11.66-9.56-92.2-54.13-96.92-60.43l27.32-16.17c14.7,8.5,95.36,57.46,99.66,63.95,4.04,6.09,1.8,11.92,2.28,18.92ZM245.86,225.64c8.8-.1,10.59,6.13,11.27,6.16,2.81.09,16.38-26.65,21.24-30.62,5.63-4.58,10.59-3.8,17.37-5.45l-33.03,52.63c-1.62,2.13-4.01,3.21-6.43,1.6-1.13-5.74-24.71-24.16-10.42-24.32ZM174.36,253.8l-.13-.03c-3.48-.93-6.74-2.48-9.7-4.53-22.15-15.35-54.08-27.49-73.64-43.41-3.57-2.9-5.76-5.39-6.4-10.11-2.4-17.5.26-39,.02-58.07,16.22,7.57,13.48,7.68,14.17,23.54.18,4.17-.71,9.55.03,13.32,1.25,6.35,23.94,16.62,29.93,21.21v-29.82c8.59,6.57,45.72,24.59,45.72,35.31v52.58ZM193.28,136.09c4.67,3.07,19.96,11.06,18.98,16.44-.23,1.29-21.62,12.85-22.93,12.83-5.69-.09-68.71-42.86-84.33-49.69-1.08-2.2.76-3.25,2.35-4.7,1.38-1.25,19.49-13.72,20.73-13.75,3.8-.09,57.65,33.91,65.21,38.88Z";

    const uniqueId = useMemo(() => Math.random().toString(36).substr(2, 9), []);
    const gradientId = `premiumGradient-${uniqueId}`;
    const glowId = `glow-${uniqueId}`;
    const whiteGlowId = `whiteGlow-${uniqueId}`;

    const strokeColor = fillColor === 'white'
        ? '#ffffff'
        : fillColor === 'brand'
            ? '#037fd2'
            : `url(#${gradientId})`;

    const glowColor = fillColor === 'white'
        ? 'rgba(255,255,255,0.3)'
        : 'rgba(3,127,210,0.3)';

    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-10 h-10',
        lg: 'w-16 h-16',
        xl: 'w-24 h-24',
        '2xl': 'w-32 h-32',
        '3xl': 'w-40 h-40'
    };

    return (
        <div className={`relative ${sizeClasses[size]} ${className} flex items-center justify-center`}>
            <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 375.92 328.55"
                className={`w-full h-full`}
                style={{ filter: `drop-shadow(0 0 15px ${glowColor})` }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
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
                    <filter id={whiteGlowId} x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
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
                    stroke={fillColor === 'white' ? '#ffffff' : '#e2e8f0'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={fillColor === 'white' ? 'opacity-30' : 'opacity-20'}
                />

                {/* Animated or Static Fill Path */}
                {animated ? (
                    <motion.path
                        d={pathData}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="0 1"
                        style={{
                            filter: `url(#${fillColor === 'white' ? whiteGlowId : glowId})`,
                        }}
                        initial={{ pathLength: 0, opacity: 0.5 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                            duration: 3,
                            ease: "easeInOut",
                            repeat: Infinity,
                            repeatType: "reverse",
                            repeatDelay: 0.5
                        }}
                    />
                ) : (
                    <path
                        d={pathData}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                            filter: `url(#${fillColor === 'white' ? whiteGlowId : glowId})`,
                        }}
                    />
                )}
            </motion.svg>
        </div>
    );
}
