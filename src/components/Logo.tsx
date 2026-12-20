interface LogoProps {
  size?: number
}

/** The inci-lens mark: a pump bottle seen through camera viewfinder corners, a hair wave on it. */
export default function Logo({ size = 32 }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 30 V14 a4 4 0 0 1 4 -4 H30 M70 10 H86 a4 4 0 0 1 4 4 V30 M90 70 V86 a4 4 0 0 1 -4 4 H70 M30 90 H14 a4 4 0 0 1 -4 -4 V70 M44 23 H62" />
        <path
          d="M44 28 H56 V35 H66 a6 6 0 0 1 6 6 V76 a6 6 0 0 1 -6 6 H34 a6 6 0 0 1 -6 -6 V41 a6 6 0 0 1 6 -6 H44Z"
          fill="currentColor"
        />
      </g>
      <path
        d="M34 60 q5 -6 10 0 t10 0 t10 0"
        fill="none"
        stroke="var(--cut)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}
