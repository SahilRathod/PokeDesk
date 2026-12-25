// All artwork in this layer is scenery. The Pokémon stays on its own static layer.
const trees = [
  [0, 588, 1.8],
  [50, 605, 1.45],
  [89, 630, 0.84],
  [115, 635, 1.02],
  [146, 645, 0.7],
  [176, 657, 0.87],
  [219, 671, 0.58],
  [257, 685, 0.45],
  [316, 701, 0.54],
  [335, 705, 0.43],
  [432, 725, 0.44],
  [469, 749, 0.65],
  [493, 743, 0.51],
  [516, 745, 0.33],
  [1092, 705, 0.47],
  [1124, 702, 0.7],
  [1174, 695, 0.52],
  [1225, 670, 0.38],
  [1312, 651, 0.63],
  [1350, 661, 0.79],
  [1394, 637, 0.54],
  [1452, 612, 0.72],
  [1485, 611, 1.12],
  [1522, 613, 0.94],
  [1551, 576, 1.53],
  [1590, 555, 1.95],
];
export function Panorama({ type }: { type: string }) {
  const sea = type === 'Water';
  return (
    <svg className="panorama" viewBox="0 0 1600 800" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern
          id="grainDots"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <circle cx="3" cy="3" r="1.2" fill="var(--deep)" />
        </pattern>
        <linearGradient id="summit" x2="0" y2="1">
          <stop stopColor="var(--glow)" stopOpacity=".15" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity=".8" />
        </linearGradient>
        <path
          id="cloudBank"
          d="M0 43h57q11-24 38-19c10-33 65-34 79 2q28-9 37 10h53q9 4 0 7h-86q-7 5 0 8h146q9 4 0 8H9q-8-3 0-6h60q6-4 0-5H0q-5-3 0-5m129 23h88q10 3 0 6h-88q-9-3 0-6m101 0h37q9 3 0 5h-37q-8-2 0-5"
        />
        <path
          id="cedar"
          d="M-2 1v-15l-31 4 15-11-11 3 20-18-16 5 15-14-9 2 15-17-10 4 12-21-6 4 8-30 8 29-6-4 13 22-10-4 16 18-10-4 13 15-13-4 19 17-11-3 13 11-30-4V1z"
        />
        <g id="shrine">
          <path d="M0 0q55 13 119 0l-7 10q-46 8-105 0ZM9 14h100v5H9zM5 31h109v5H5zM24 16h8l-7 82H15zM87 16h8l9 82H94zM54 17h11v16H54Z" />
          <path
            d="M27 35q32 23 64 0M39 42v8m13-3v8m14-8v8m13-13v8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </g>
        <path id="birdMark" d="M-17-6Q-4-5 0 1 6-5 17-4 3 0 0 6-5-1-17-6Z" />
      </defs>
      <g fill="var(--glow)" opacity=".37">
        <use href="#cloudBank" transform="translate(-44 283) scale(.83)" />
        <use href="#cloudBank" transform="translate(1640 235) scale(-.86 .86)" />
        <use href="#cloudBank" transform="translate(1250 339) scale(.58)" />
        <use href="#cloudBank" transform="translate(310 375) scale(-.6 .54)" />
      </g>
      <path
        fill="url(#summit)"
        d="M0 478 110 446 130 458 199 391 243 425 278 416 303 437 335 425 444 497 501 469 560 522 642 525 730 472 888 560 1012 524 1119 438 1145 451 1195 412 1222 423 1306 364 1349 390 1394 359 1443 385 1512 322 1600 375V800H0Z"
      />
      <path
        fill="var(--haze)"
        d="M0 428 48 454 88 447 142 490 165 494 209 514 301 454 338 440 411 364 437 361 481 408 585 474 686 465 746 485 900 536 1099 452 1130 472 1212 436 1263 455 1380 387 1412 422 1427 415 1462 448 1538 407 1600 377V800H0Z"
      />
      <path
        fill="var(--glow)"
        opacity=".69"
        d="M332 443 411 364 437 361 481 408 519 436 471 416 486 441 442 402 451 432 421 398 397 420 406 397 356 441 381 407ZM1280 448l100-61 32 35-33-15-9 17-8-12z"
      />
      <g fill="var(--glow)" opacity=".8">
        <path d="M195 500h147l46-6h104l84 7-164 4H230zm815 6h224l41-7h226l-83 5-45 6h-203zM2 388h118l21 3H48zm221 23h70l-18 3h-69z" />
      </g>
      <path
        fill="var(--middle)"
        d="m0 380 44 56 12-2 62 65 46-4 51 38 39-14 74 33 30-13 76 34 23-11 44 38 129 29 228-41 175-22 115 32 167-112 33 6 39-19 37 10 109-94 32-5 35-46v432H0Z"
      />
      <path
        fill="url(#grainDots)"
        opacity=".33"
        d="M0 403 90 495 168 515 338 597 494 611 720 731 1095 652 1300 535 1433 495 1600 401V800H0Z"
      />
      {!sea && (
        <g fill="var(--ridge)" color="var(--ridge)">
          <use href="#shrine" transform="translate(1202 455) scale(.94 1.02)" />
          <path d="M0 508 52 522 126 594 184 558 220 577 306 598 332 609 407 586 485 642 547 639 660 687 910 714 1051 664 1106 632 1131 582 1178 574 1199 555 1224 548 1285 550 1314 570 1360 567 1410 518 1434 523 1520 456 1600 435V800H0Z" />
          {trees.map(([x, y, h]) => (
            <use
              key={x}
              href="#cedar"
              transform={
                'translate(' + x + ' ' + (y - 63) + ') scale(' + h * 0.72 + ' ' + h * 0.72 + ')'
              }
            />
          ))}
        </g>
      )}
      {sea ? (
        <g fill="var(--ridge)">
          <path d="M0 515q71-100 226 4t298 25l417 61q120-94 238-61t224-34q116-74 197-44v334H0Z" />
          <path
            fill="var(--glow)"
            d="M0 553q61-41 163 6T351 591Q261 632 159 582T0 608ZM1120 604q133 14 281-55t199-31v36q-77-17-195 25t-285 25"
          />
        </g>
      ) : (
        <g fill="var(--deep)">
          <use href="#birdMark" transform="translate(293 381) rotate(15) scale(.83)" />
          <use href="#birdMark" transform="translate(251 352) rotate(-11) scale(.52)" />
          <use href="#birdMark" transform="translate(325 358) rotate(-13) scale(.46)" />
          {trees.map(([x, y, h]) => (
            <use
              key={x}
              href="#cedar"
              transform={'translate(' + x + ' ' + (y + 16) + ') scale(' + h + ')'}
            />
          ))}
        </g>
      )}
      <path
        fill="var(--deep)"
        d="M0 554 48 610 121 629 172 655 204 655 233 680 279 674 330 706 388 691 423 704 479 734 553 728 656 764 694 743 830 756 941 723 962 740 1058 707 1116 704 1197 663 1254 665 1324 630 1382 641 1430 610 1480 598 1530 557 1600 522V800H0Z"
      />
    </svg>
  );
}
