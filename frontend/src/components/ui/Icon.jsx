// Ícones de traço fino. Para usar um novo ícone na configuração, adicione o caminho aqui.
const PATHS = {
  gift: 'M4 11h16v3H4zM6 14h12v7H6zM12 11v10M12 11c-2-5-7-4-5.5-1.2C7.6 11.4 12 11 12 11zM12 11c2-5 7-4 5.5-1.2C16.4 11.4 12 11 12 11z',
  pan: 'M3 11h13v2.5a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 3 13.5zM16 12h5M7 8c0-1.5 1.5-1.5 1.5-3M11 8c0-1.5 1.5-1.5 1.5-3',
  wine: 'M8 3h8c0 5.5-1.8 8.5-4 8.5S8 8.5 8 3zM12 11.5V20M8.5 20.5h7M8.3 6.5h7.4',
  boat: 'M3 16h18l-2.5 4h-13zM12 3v12M12 4l6 10h-6M12 6.5l-4.5 7.5H12',
  home: 'M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 20v-5.5h4V20',
  cup: 'M5 9h12v4a6 6 0 0 1-12 0zM17 10.5h1.5a2 2 0 0 1 0 4H17M4 21h14M9 3c0 1.5 1.5 1.5 1.5 3.5M12.5 3c0 1.5 1.5 1.5 1.5 3.5',
  plane: 'M3 13l18-7-5 14-4-5-4 2 1-4zM12 15l9-9',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  camera: 'M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  bed: 'M3 18V7M3 14h18v4M21 14v-2.5a2.5 2.5 0 0 0-2.5-2.5H11v5M7 11.5a1.8 1.8 0 1 0 0-.1',
  car: 'M4 15l2-5a2 2 0 0 1 2-1.3h8A2 2 0 0 1 18 10l2 5v4H4zM4 15h16M7.5 17.5h.01M16.5 17.5h.01',
  scissors: 'M7 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.8 15.6L18 4M15.2 15.6L6 4',
  chat: 'M4 5h16v11H10l-4 3v-3H4zM8 9.5h8M8 12.5h5',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5h.01',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  logout: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10',
  trash: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  download: 'M12 4v11M7 10.5l5 4.5 5-4.5M5 20h14',
};

export default function Icon({ name, size = 24, strokeWidth = 1.3, className, title }) {
  const d = PATHS[name] ?? PATHS.gift;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={d} />
    </svg>
  );
}
