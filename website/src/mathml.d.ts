import 'react'

type MathProps = React.HTMLAttributes<HTMLElement> & { display?: string; width?: string }
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      math: MathProps; mrow: MathProps; mi: MathProps; mo: MathProps; mn: MathProps; mtext: MathProps
      msub: MathProps; msup: MathProps; mfrac: MathProps; mspace: MathProps; mtable: MathProps; mtr: MathProps; mtd: MathProps; mover: MathProps
    }
  }
}
