/** Decorative landscape in three ink shades, behind the poster artwork. */
export function Scenery() {
  return (
    <svg className="scenery" aria-hidden="true" viewBox="0 0 1600 850" preserveAspectRatio="none">
      <defs>
        <pattern
          id="dots"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(20)"
        >
          <circle cx="3.5" cy="3.5" r="1.3" fill="var(--shade)" />
        </pattern>
        <linearGradient id="fade" x2="0" y2="1">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask id="screen">
          <path d="M0 400H1600V850H0Z" fill="url(#fade)" />
        </mask>
        <path
          id="cloud"
          d="M-12 71h60c2-25 25-40 52-32a50 50 0 0 1 89 6c8-5 27-2 30 10h58c12 0 12 7 0 7H161c-12 0-12 10 1 10h174c15 0 15 8 0 8H-12Zm104 17h85q9 3 0 6H92q-8-3 0-6m167 0h156q9 3 0 6H259q-9-3 0-6"
        />
        <path
          id="ridge"
          d="M0 347l64 20 36 39 31-2 38 42 17 1 61 86 16-8 17 19 76-65 36 8 46 58 10-5 52 50 79-81 31 43 57-32 91 65 81-3 21 123H0Z"
        />
      </defs>
      <g fill="var(--light)" opacity=".22">
        <use href="#cloud" transform="translate(-64 308) scale(.91)" />
        <use href="#cloud" transform="translate(1650 230) scale(-.85 .85)" />
        <use href="#cloud" transform="translate(1502 332) scale(-.65 .65)" />
      </g>
      <g fill="var(--light)" opacity=".65">
        <path d="m0 485 73-4 65 18 41-23 26 17 49-28 55 52 72-69 19-4 37 41 18-10 29 17 72-17 64 73 233-48 133 26 73-43 144 29 100-64 33 15 21-10 45 24 98-82 16 3 49-43 77 66 48-18v468H0Z" />
      </g>
      <g fill="var(--mid)">
        <use href="#ridge" transform="translate(-15 96)" />
        <use href="#ridge" transform="translate(1690 84) scale(-1.13 1)" />
        <path d="M0 710H1600V850H0Z" />
      </g>
      <path
        fill="var(--tint)"
        d="M0 544l36 15 56 51 30-17 39 25 20 2 48 34 56-8 56 14 76-74 29 17 42 51 22 9 23 52 95-9 199 106 124-72 94-8 32-42 43-19 61-75 40 35 17-6 66 33 53-43 26-52 46-5 33-30 11-34 34-8 78-62 38-14v407H0Z"
      />
      <path
        fill="var(--shade)"
        d="M0 530l111 110 68 22 46 30 58 3 54 48 107-16 30 5 71 39 61-7 47 19 80-14 55 8 82-14 79 26 64-36 36 5 89-47 109-3 49-61 54-19 39-47 19 8 75-80 35-20 42-43v406H0Z"
      />
      <path
        fill="var(--tint)"
        d="m0 568 65 58-41-16 70 62-65-30L0 645Zm1600-66-39 43-13 4-68 71 52-32 25-7-75 66 81-50 37-7ZM90 798l190-30 30 5 86-4-28 10Zm1510-48-196 26-26-6-61 6 12-13Z"
      />
      <path fill="url(#dots)" mask="url(#screen)" opacity=".48" d="M0 420H1600V850H0Z" />
    </svg>
  );
}
