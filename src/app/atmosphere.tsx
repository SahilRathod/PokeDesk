// Original scenery accents. The profile illustration always stays still.
const motifs: Record<string, string> = {
  Fire: 'M6 31Q-2 25 6 15Q13 7 12 1Q24 14 17 22L22 17Q22 27 14 31Q17 23 11 19Q12 25 6 31',
  Electric: 'M14 1L2 19H11L6 31L23 12H14L21 1Z',
  Ghost: 'M11 31Q-3 23 7 15Q17 9 12 0Q28 11 14 20Q3 27 17 29Z',
  Fairy: 'M12 0Q13 15 24 16Q13 18 12 32Q10 17 0 16Q10 14 12 0',
  Poison: 'M12 4a11 11 0 1 1-.01 0M12 6a9 9 0 1 0 .01 0M6 15q1-6 6-6l-2 3Z',
  Dragon: 'M0 25Q3 13 16 12Q23 11 24 7Q23 16 10 17Q5 17 0 25M7 24Q16 17 24 17L18 21Z',
  Ice: 'M11 2H13V14L22 8L23 10L14 16L23 22L22 24L13 18V30H11V18L2 24L1 22L10 16L1 10L2 8L11 14Z',
  Water: 'M12 1Q-9 29 12 30Q33 29 12 1M5 18Q3 28 13 27Q6 25 5 18',
  Grass: 'M22 1Q-4 9 4 26L17 10L6 27Q24 27 22 1',
  Flying: 'M2 30L7 21Q1 12 21 2L18 13L12 16L17 15Q16 20 9 22L4 31Z',
  Bug: 'M12 18Q-6 -5 3 17L7 20Q1 29 12 23Q23 29 17 20L21 17Q30 -5 12 18',
  Rock: 'M4 10L17 4L23 16L18 25L5 27L1 20Z',
  Ground: 'M1 18L22 11L17 17L3 20ZM9 23L21 19L13 24Z',
  Fighting: 'M4 23L15 3L19 3L11 21ZM11 27L19 10L23 10L18 25Z',
  Steel: 'M12 3L23 10V22L12 29L1 22V10ZM12 7L4 12V20L12 25L20 20V12Z',
  Psychic:
    'M2 20C-2 -1 23 0 23 15C23 32 3 29 5 16C6 9 16 8 17 16C14 11 7 13 8 19C10 26 20 23 20 15C19 4 3 3 2 20',
  Dark: 'M21 24Q-4 32 4 10Q7 5 13 4Q-1 24 21 24',
  Normal: 'M12 4L15 13L23 16L15 19L12 28L9 19L1 16L9 13Z',
};
export function Atmosphere({ type }: { type: string }) {
  return (
    <div aria-hidden="true" className="atmosphere">
      {Array.from({ length: 14 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 32"
          style={{
            left: (i % 2 ? 66 : 9) + ((i * 11) % 26) + '%',
            top: 15 + ((i * 23) % 79) + '%',
            width: 10 + ((i * 7) % 19),
            animationDelay: -(i * 1.7) + 's',
            animationDuration: 6 + (i % 6) + 's',
          }}
        >
          <path fillRule="evenodd" d={motifs[type]} />
        </svg>
      ))}
    </div>
  );
}
