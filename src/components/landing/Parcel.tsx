import { QR_PATH, QR_SIZE } from "./qr";

/** Original isometric parcel. The shipping label and tape share the box's planes. */
export function Parcel({ stage = 0 }: { stage?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 440 326" className="block w-full overflow-visible">
      <defs>
        <linearGradient id="top" x2=".8" y2="1"><stop stopColor="#fff4da"/><stop offset="1" stopColor="#e8b57b"/></linearGradient>
        <linearGradient id="front" x2="1" y2=".5"><stop stopColor="#f6ce94"/><stop offset="1" stopColor="#e1a76a"/></linearGradient>
        <linearGradient id="end" x2="1" y2=".3"><stop stopColor="#aa6839"/><stop offset="1" stopColor="#ce8e53"/></linearGradient>
        <linearGradient id="tape" x2="1" y2=".8"><stop stopColor="#4cb3ff"/><stop offset=".55" stopColor="#1762ea"/><stop offset="1" stopColor="#0945c7"/></linearGradient>
        <radialGradient id="shade"><stop stopColor="#193d72" stopOpacity=".32"/><stop offset="1" stopColor="#38588d" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="216" cy="270" rx="202" ry="54" fill="url(#shade)" />
      <g className="ce-parcel-body" style={{ transform: 'translateY(' + [0,-9,-3][stage] + 'px) rotate(' + [0,3,-2][stage] + 'deg)' }}>
        <path d="M69 93 204 30 370 89 235 161Z" fill="url(#top)"/>
        <path d="M69 93 235 161V304L69 229Z" fill="url(#front)"/>
        <path d="M235 161 370 89V227L235 304Z" fill="url(#end)"/>
        <path d="M70 94 235 162 369 90M235 162V302" stroke="white" strokeOpacity=".36" fill="none" strokeWidth="2"/>
        <path d="M132 64 170 46 335 108 297 128Z" fill="url(#tape)"/>
        <path d="M297 128 335 108V169L328 169 323 175 316 174 313 181 305 180 297 190Z" fill="#0e41a8"/>
        <path d="M150 55 316 118V177" stroke="#052b78" strokeOpacity=".42" fill="none"/>
        <g transform="matrix(1 .407 0 1 88 122)">
          <rect width="102" height="76" rx="3" fill="#fffdf7"/>
          <svg x="7" y="7" width="39" height="39" viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}><path d={QR_PATH} fill="#1a2540"/></svg>
          <g fill="#132543">
            <text x="52" y="21" fontSize="15" fontWeight="800">402</text>
            <path d="M53 28h39v2H53zm0 5h25v2H53zm0 6h34v2H53z"/>
            {Array.from({length:31}, (_,i)=><rect key={i} x={8+i*2.82} y="53" width={[1,2,1.5,.7,2.3][i%5]} height="14"/>)}
          </g>
        </g>
        <g transform="matrix(1 -.53 0 1 254 236)" fill="none" stroke="#392414" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M2 19h28M8 15V-6L2 1M8-6l6 7m9 14V-6l-6 7m6-7 6 7"/>
        </g>
        <path d="M91 212 128 228" stroke="#6e452d" strokeWidth="3" opacity=".6"/>
      </g>
    </svg>
  );
}
