import type { CSSProperties } from 'react';

interface KopiLogoProps {
  variant?: 'auth' | 'header';
  style?: CSSProperties;
}

export function KopiLogo({ variant = 'header', style }: KopiLogoProps) {
  const isAuth = variant === 'auth';
  const width = isAuth ? 100 : 73;
  const height = isAuth ? 52 : 38;

  return (
     <svg
       width={width}
       height={height}
       viewBox="0 0 67 35"
       fill="none"
       role="img"
       aria-label="kopi"
       style={{ display: 'block', flexShrink: 0, ...style }}
     >
       {/* K — без изменений */}
       <rect x="1.5" y="3" width="4.8" height="28" rx="2.4" fill="currentColor" />
       <circle cx="16.5" cy="10.5" r="4.5" fill="currentColor" />
       <path d="M11.8 19.1L20.2 28.6" stroke="currentColor" strokeWidth="4.8" strokeLinecap="round" />

       {/* o — геометрический гротеск */}
       <path
         fillRule="evenodd"
         clipRule="evenodd"
         d="M31.8 9.4A7.9 8.2 0 1 1 31.8 25.8A7.9 8.2 0 1 1 31.8 9.4ZM31.8 13.1A3.4 4.5 0 1 0 31.8 22.1A3.4 4.5 0 1 0 31.8 13.1Z"
         fill="currentColor"
       />

       {/* p — строгая стойка + чаша с сужением к стыку */}
       <path
         fillRule="evenodd"
         clipRule="evenodd"
         d="M42.2 9.7H46.7V12.1C47.6 10.3 49.1 9.4 51.1 9.4C55.1 9.4 58.3 13.1 58.3 17.6C58.3 22.1 55.1 25.8 51.1 25.8C49.1 25.8 47.6 24.9 46.7 23.1V31H42.2ZM46.7 17.6C46.7 20.9 48.1 22.1 50.6 22.1C52.4 22.1 53.9 20.1 53.9 17.6C53.9 15.1 52.4 13.1 50.6 13.1C48.1 13.1 46.7 14.3 46.7 17.6Z"
         fill="currentColor"
       />

       {/* i — строгая стойка + круглая точка вровень с K */}
       <rect x="61" y="9.7" width="4.5" height="15.8" fill="currentColor" />
       <circle cx="63.25" cy="5.4" r="2.4" fill="currentColor" />
     </svg>
   );
 }

 export function KopiWatermark({ style }: { style?: CSSProperties }) {
   return (
     <svg
       width="92"
       height="112"
       viewBox="0 0 28 34"
       fill="none"
       aria-hidden="true"
       style={style}
     >
       <rect x="2" y="3" width="4.5" height="28" rx="2.25" fill="currentColor" />
       <circle cx="18" cy="10.5" r="4.5" fill="currentColor" />
       <path d="M13 19L23 30" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
     </svg>
   );
 }
