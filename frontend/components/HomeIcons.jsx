// Thin line icons for the homepage feature strip and "Why Rooman" badges.
const PATHS = {
  drop: <><path d="M12 3.5c3.6 4.3 5.5 7.6 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.6 1.9-5.9 5.5-10.2Z" /><path d="M9.3 14.2a2.8 2.8 0 0 0 2.4 2.6" /></>,
  bottle: <><path d="M9 3h6v3H9z" /><path d="M10 6v2.2M14 6v2.2" /><rect x="6" y="8.2" width="12" height="12.8" rx="2.2" /><path d="M9 13h6v4H9z" /></>,
  attar: <><path d="M12 2.5v3" /><path d="M10 5.5h4l-.6 2.5h-2.8Z" /><path d="M12 8c4 1.8 6 4.6 6 7.4A6 6 0 0 1 6 15.4C6 12.6 8 9.8 12 8Z" /></>,
  store: <><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5c0 1.5 1.1 2.5 2.7 2.5S9.3 11 9.3 9.5c0 1.5 1.2 2.5 2.7 2.5s2.7-1 2.7-2.5c0 1.5 1 2.5 2.6 2.5S20 11 20 9.5" /><path d="M5.5 12v8h13v-8" /><path d="M10 20v-4.5h4V20" /></>,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M3 9h18M12 9v11" /><path d="M12 9c-1-3.2-4.8-4.4-5.3-2.2C6.3 8.6 9.4 9 12 9Zm0 0c1-3.2 4.8-4.4 5.3-2.2.4 1.8-2.7 2.2-5.3 2.2Z" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>,
  tag: <><path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-7 7a1.4 1.4 0 0 1-2 0l-8.1-7.9Z" /><circle cx="8.2" cy="8.2" r="1.4" /></>,
  sparkle: <><path d="M12 3c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7Z" /><path d="M19 16c.3 1.6 1 2.3 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5Z" /></>,
  heart: <path d="M20.8 8.7c0 4.4-8.8 10-8.8 10s-8.8-5.6-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />,
};

export default function HomeIcon({ name }) {
  return <svg className="home-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">{PATHS[name]}</svg>;
}
