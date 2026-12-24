const paths = {
  trainer: (
    <g>
      <circle cx="12" cy="12" r="9.7" />
      <circle cx="12" cy="9" r="3.1" />
      <path d="M5.2 18.7a7.5 7.5 0 0113.6 0" />
    </g>
  ),
  gallery: (
    <g>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="9" cy="9" r="1.6" />
      <path d="m4 18 5-5 3 3 4-5 5 6" />
    </g>
  ),
  ball: (
    <g stroke="none" fill="currentColor" transform="rotate(-28 12 12)">
      <path d="M.35 10.9a11.7 11.7 0 0 1 23.3 0h-6.8a5 5 0 0 0-9.7 0zM.35 13.1a11.7 11.7 0 0 0 23.3 0h-6.8a5 5 0 0 1-9.7 0z" />
      <circle cx="12" cy="12" r="3" />
    </g>
  ),
  heart: (
    <path d="M20.6 5.5c-2.3-2.4-6.1-1.9-8.6 1.1-2.5-3-6.3-3.5-8.6-1.1C-1.1 10.5 5 16 12 21c7-5 13.1-10.5 8.6-15.5Z" />
  ),
  grid: (
    <>
      {[3, 14].map((x) =>
        [3, 14].map((y) => <rect key={x + '-' + y} x={x} y={y} width="7" height="7" rx="1.6" />),
      )}
    </>
  ),
  book: (
    <path d="M12 6c-2-2-6-2.75-10-2v15c4-.75 8 0 10 2 2-2 6-2.75 10-2V4c-4-.75-8 0-10 2Zm0 0v15" />
  ),
  compare: <path d="M3 7h17l-4-4M21 17H4l4 4" />,
  team: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2 20v-1a7 5 0 0 1 14 0v1M15.5 5a3.3 3.3 0 0 1 0 6.3M18 14.5q4 1 4 5.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.4" cy="10.4" r="7.25" />
      <path d="m16.2 16.2 5 5" />
    </>
  ),
  right: <path d="M4 12h16m-7-7 7 7-7 7" />,
  down: <path d="M12 3v17m-6-6 6 6 6-6" />,
  cross: <path d="M5 5l14 14M5 19 19 5" />,
  add: <path d="M12 4v16m-8-8h16" />,
  shuffle: (
    <path d="M3 6h2c6.5 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2c2.5 0 4-1.5 5.5-4m3-4C15 7.5 16 6 19 6h2m-3-3 3 3-3 3" />
  ),
  flame: (
    <path
      fill="currentColor"
      stroke="none"
      d="M11 1c.5 7-8 8.6-8 15 0 4.3 3.8 6.6 7 6.9-3.3-4.7 2.7-6.6 3.2-10.3 1.7 3.9 5.4 6 1 10.1 5.1-1 7-4.5 7-8.1 0-3.9-2.3-6.8-4.2-8.9.3 2-.7 3.6-1.2 3.8C16.7 5.7 13 2 11 1Z"
    />
  ),
  wing: (
    <path
      fill="currentColor"
      stroke="none"
      d="M1 18C4 6 8 5 23 4l-3 4-8 2 7-.4-3 3.5-7 1.4 5.7.3C12 20 7 21 1 18Z"
    />
  ),
  star: (
    <path
      stroke="none"
      fill="currentColor"
      d="M12 0C14 9 15 10 24 12 15 14 14 15 12 24 10 15 9 14 0 12 9 10 10 9 12 0"
    />
  ),
  check: <path d="m4 12 5 5L20 6" />,
  menu: <path d="M2 7H22M2 16H22" />,
  download: <path d="M12 2v13M7 10l5 5 5-5M3 16v4h18v-4" />,
  upload: <path d="M12 15V2M7 7l5-5 5 5M3 16v4h18v-4" />,
  play: <path d="M7 4l13 8-13 8z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="4" />,
};
export type IconName = keyof typeof paths;
export function Icon({
  name,
  size = 20,
  fill = false,
}: {
  name: IconName;
  size?: number;
  fill?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

const icons = [
  'M12 1A11 11 0 1 1 12 23 11 11 0 1 1 12 1M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12',
  'M2 10V7a2 2 0 0 1 4 0v4h1V4a2 2 0 0 1 4 0v7h1V3a2 2 0 0 1 4 0v8h1V5a2 2 0 0 1 4 0v7H9v2h13v2l-5 6H7l-5-7Z',
  'M1 16C2 8 6 4 14 4h9c-1.5 4-4.6 6-9 6H9l11 1c-1.4 3-4.5 4.2-8 4.2H8l8 1.4C13 21 4 22 1 16Z',
  'M2 11a10 10 0 0 1 20 0c0 4-2 6-5 7v4h-3v-3h-1v3h-2v-3h-1v3H7v-4c-3-1-5-3-5-7Zm4-1a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m7 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  'M1 20 9 4h5l-8 16Zm7 0 8-16 7 16Z',
  'M1 15 6 5l11-3-5 12-8 6zm5 6 8-6 7 2-5 5zm9-8 4-10 4 12Z',
  'M7 1l3 3h4l3-3 1.5 1.5L16 5l2 3H6l2-3-2.5-2.5zM5 8l6 4v11C3 21 1 14 5 8zm14 0c4 6 2 13-6 15V12z',
  'M22 12c0 3-1 5-3 6l4 3c-8 3-22 2-22-9a10.5 10.5 0 1 1 21 0ZM6 10a2 3 0 1 0 4 0 2 3 0 1 0-4 0m7 0a2 3 0 1 0 4 0 2 3 0 1 0-4 0',
  'M6 2h12l6 10-6 10H6L0 12Zm1 10a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  'M11 1c1 6-6 7-4 13-2-1-2.5-3-2.3-5C-1 18 6.7 23 11 23c-5-4-1-8 2-11-1 4 5 5 1 11 7-1 10-9 4-16 .5 3-.4 4-1 5C17 6 14 3 11 1Z',
  'M12 1c-2 4-9 10-9 14a9 8.4 0 1 0 18 0c0-4-7-10-9-14Zm-6 14c1 2 2 4 6 5-4 1-7-1-6-5Z',
  'M20 1C15 5-1 3 3 17l-2 5 5-3C18 25 24 14 20 1ZM5 18C6 12 11 11 17 7c-4 5-8 6-12 11Z',
  'M13 0 3 14h8L8 24l13-15h-8l4-9Z',
  'M15 16c-5 3-10-3-6-7 3-3 7-1 7 2-1-2-4-2-5 0-1 4 6 5 7 0C19 4 8 2 5 9c-4 8 4 14 13 11C6 28-4 14 3 6 11-4 27 4 21 15c-2 4-7 5-11 3l5-2Z',
  'M11 1h2v4l3-2 1 2-4 3v2l3-1 1-5 2 1-1 3 4-2 1 2-4 2 3 2-1 2-5-3-2 1 2 1 5-3 1 2-3 2 4 2-1 2-4-2 1 3-2 1-1-5-3-1v2l4 3-1 2-3-2v4h-2v-4l-3 2-1-2 4-3v-2l-3 1-1 5-2-1 1-3-4 2-1-2 4-2-3-2 1-2 5 3 2-1-2-1-5 3-1-2 3-2-4-2 1-2 4 2-1-3 2-1 1 5 3 1V8L7 5l1-2 3 2Z',
  'M1 16 9 7 7 3l7 2 7-4-3 6 5 3-9 7-5-1 5 3 6-1-8 5-9-5zM11 10l3 2 3-3Z',
  'M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22Zm-1 2c-8 2-8 16 0 18 10-6 10-12 0-18Z',
  'M12 0l3 7 7-2-4 7 4 7-7-2-3 7-3-7-7 2 4-7-4-7 7 2Zm0 7-3 5 3 5 3-5Z',
];
export function TypeIcon({ index, size = 16 }: { index: number; size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
      <path fillRule="evenodd" d={icons[index]} />
    </svg>
  );
}
