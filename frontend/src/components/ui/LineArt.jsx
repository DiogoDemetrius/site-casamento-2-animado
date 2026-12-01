// Ilustrações em traço fino para os locais (igreja e taças) e outros detalhes.
const ART = {
  church: (
    <>
      <path d="M60 14v14M54 20h12" />
      <path d="M40 58l20-24 20 24" />
      <path d="M44 54v46h32V54" />
      <path d="M56 100V82a4 4 0 0 1 8 0v18" />
      <circle cx="60" cy="66" r="5" />
      <path d="M24 100V70l16-12M96 100V70L80 58" />
      <path d="M24 100h72" />
      <path d="M30 80h6v8h-6zM84 80h6v8h-6z" />
    </>
  ),
  toast: (
    <>
      <path d="M38 30h18l-2 26a7 7 0 0 1-14 0z" />
      <path d="M47 63v28M39 92h16" />
      <path d="M66 30h18l-2 26a7 7 0 0 1-14 0z" transform="rotate(14 75 60)" />
      <path d="M75 63v28M67 92h16" transform="rotate(14 75 60)" />
      <path d="M40 42h14M68 42h14" transform="translate(0 0)" />
      <path d="M58 20l3-8M64 22l7-5M52 21l-4-7" />
    </>
  ),
  rings: (
    <>
      <circle cx="50" cy="62" r="18" />
      <circle cx="70" cy="62" r="18" />
      <path d="M66 38l4-6 4 6-4 4z" />
    </>
  ),
};

export default function LineArt({ name = 'rings', className = '' }) {
  return (
    <svg className={`line-art ${className}`} viewBox="0 0 120 110" aria-hidden="true">
      {ART[name] ?? ART.rings}
    </svg>
  );
}
