const illustrations = [
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="44"
    height="44"
    viewBox="0 0 44 44"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M23.5 38H9.75A2.75 2.75 0 0 1 7 35.25V7a2.75 2.75 0 0 1 2.75-2.75H23L32 13.25V19M23 4.25V11a2.25 2.25 0 0 0 2.25 2.25H32M12.25 14.5H18M12.25 20H24M12.25 25.5h6" />
    <g stroke="#ad6a14">
      <circle cx="30.5" cy="30.5" r="8.25" />
      <path d="m26.75 30.5 2.5 2.5 5-5.25" />
    </g>
  </svg>,
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="44"
    height="44"
    viewBox="0 0 44 44"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="8.25" y="4.5" width="27.5" height="35" rx="3.25" />
    <path d="M11.75 4.5v35M19 32.5h9.25" />
    <g stroke="#ad6a14">
      <circle cx="23.75" cy="19.25" r="8" />
      <ellipse cx="23.75" cy="19.25" rx="3.25" ry="8" />
      <path d="M15.75 19.25h16" />
    </g>
  </svg>,
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="44"
    height="44"
    viewBox="0 0 44 44"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 32.25H6.75A2.75 2.75 0 0 1 4 29.5V10a2.75 2.75 0 0 1 2.75-2.75h30.5A2.75 2.75 0 0 1 40 10v19.5a2.75 2.75 0 0 1-2.75 2.75h-.75M9.5 13.25H25M9.5 18.75H19M9.5 24.25h7" />
    <g stroke="#ad6a14">
      <circle cx="29" cy="23" r="6.75" />
      <path d="m26 23 2 2 4-4.25M25.25 28.65 24 38l5-3 5 3-1.25-9.35" />
    </g>
  </svg>,
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="44"
    height="44"
    viewBox="0 0 44 44"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 17.5 12.4 9a3.5 3.5 0 0 1 3.4-2.5h12.4A3.5 3.5 0 0 1 31.6 9l2.4 8.5M10 17.5h24l1.75 2.25c.8 1 1.25 2.25 1.25 3.5v4.5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-4.5c0-1.25.45-2.5 1.25-3.5L10 17.5ZM10 17.5l-2.25-2.75H5M34 17.5l2.25-2.75H39M9 29.75v2.5A1.75 1.75 0 0 0 10.75 34h2A1.75 1.75 0 0 0 14.5 32.25v-2.5M29.5 29.75v2.5A1.75 1.75 0 0 0 31.25 34h2A1.75 1.75 0 0 0 35 32.25v-2.5M11 23l3.75.75M33 23l-3.75.75M19 25h6" />
    <path
      stroke="#ad6a14"
      d="M6 32.5 3 39M38 32.5l3 6.5M22 33.5v1M22 37.5V40"
    />
  </svg>,
];
export function ServiceArt({ index }: { index: number }) {
  return illustrations[index];
}
