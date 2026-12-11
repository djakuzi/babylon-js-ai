// Schematic illustration of the assignment, not a screenshot or reference solution.
export default function OutpostPreview() {
 return <figure className="academy-outpost-preview">
  <svg viewBox="0 0 400 250" role="img" aria-labelledby="outpost-preview-title">
   <title id="outpost-preview-title">Схема лунной станции: жилой модуль, лаборатория, солнечная панель и антенна</title>
   <rect width="400" height="250" rx="12" fill="#111e2a"/>
   <path d="M22 190L220 88L381 166L182 243Z" fill="#263e4d" stroke="#718aa0"/>
   <g stroke="#526d80" fill="none"><path d="M62 169L221 229M101 149L261 214M141 129L301 198M181 109L341 182M62 210L260 108M102 223L300 128M142 236L340 148"/></g>
   <g stroke="#a9e5d6" strokeLinejoin="round">
    <path d="M89 119L148 89L202 115L143 145Z" fill="#9adac8"/><path d="M89 119L143 145V187L89 161Z" fill="#397f75"/><path d="M143 145L202 115V157L143 187Z" fill="#255358"/>
    <path d="M209 120L267 90L320 116L262 146Z" fill="#9adac8"/><path d="M209 120L262 146V188L209 162Z" fill="#397f75"/><path d="M262 146L320 116V158L262 188Z" fill="#255358"/>
    <path d="M184 136L210 123L230 134L204 148Z" fill="#9adac8"/><path d="M184 136L204 148V166L184 154Z" fill="#397f75"/>
   </g>
   <path d="M110 170V145L132 156V181Z" fill="#e1a35a" stroke="#f8cb91"/>
   <g stroke="#8bbaf5" strokeWidth="1.5"><path d="M43 198L105 168L132 182L70 213Z" fill="#264c7b"/><path d="M64 188L91 202M84 178L111 192M56 205L118 175M86 207V224" fill="none"/></g>
   <g stroke="#d7e8ef" strokeWidth="2" fill="none"><path d="M335 167V73M318 89L335 73L352 89M328 166L335 151L343 170"/></g>
   <circle cx="335" cy="72" r="5" fill="#ffc16b"/>
   <g fill="#e7edf5" fontSize="10" fontFamily="monospace"><text x="17" y="24">LUNAR OUTPOST / CONCEPT</text><text x="83" y="79">01 HABITAT</text><text x="230" y="79">02 LAB</text><text x="287" y="51">03 ANTENNA</text></g>
  </svg>
  <figcaption>Схема задания, не рендер эталона и не готовое решение.</figcaption>
 </figure>;
}
