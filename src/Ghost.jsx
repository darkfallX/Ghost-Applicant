export default function Ghost({ mood = 'idle', index = 0 }) {
  const sad = mood === 'fail'
  const happy = mood === 'pass'
  const blink = index % 9 === 3
  const shape = index % 3
  return (
    <svg
      className={'spectre ' + mood}
      aria-hidden="true"
      viewBox="0 0 40 41"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className="sheet"
        strokeWidth="1.85"
        d={
          shape === 0
            ? 'M4.5 33Q6 28 6 18C6 8 12.6 3.5 20 3.5S34 9 34 18Q34 28 36 33C37 37 34 39 30 36Q27 33 24 36Q20 40 16 36Q13 33 10 36C6 39 3 37 4.5 33Z'
            : shape === 1
              ? 'M5 34Q8 29 7 19C6 9 12 4 20 4S34 10 34 19V33C34 38 31 38 28 36Q25 33 22 36Q19 39 16 36Q13 33 10 36C6 39 3 37 5 34Z'
              : 'M5 33V18C5 9 11 4 19 4C28 4 33 11 33 19Q33 27 36 34C37 38 33 38 30 36Q27 33 24 36Q20 40 16 36Q13 33 10 36Q4 40 5 33Z'
        }
      />
      <g
        transform={
          'translate(' + (shape === 0 ? 0 : shape === 1 ? 1.3 : -1.3) + ' ' + (blink ? 1 : 0) + ')'
        }
      >
        {happy ? (
          <path strokeWidth="2.6" d="M12 18q2-5 5 0m6 0q2-5 5 0" />
        ) : (
          <path strokeWidth="3.8" d={blink && !sad ? 'M13 18h3m8-2v4' : 'M15 16v3m10-3v3'} />
        )}
        <path
          strokeWidth="1.8"
          d={
            sad
              ? 'M17 26q3-4 6 0'
              : happy
                ? 'M16 23q4 6 8 0'
                : index % 4 === 1
                  ? 'M18 25h4'
                  : 'M17 24q3 3 6 0'
          }
        />
      </g>
    </svg>
  )
}
