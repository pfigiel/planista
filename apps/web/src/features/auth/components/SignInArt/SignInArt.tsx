import clsx from 'clsx'
import classes from './SignInArt.module.css'

type Bar = [x: number, y: number, width: number, tone: Tone]
type Tone = 'dark' | 'muted' | 'light' | 'pink' | 'accent' | 'white'

// Rows of task-like bars rising from the bottom, as in the designs.
const desktopBars: Bar[] = [
  [-60, 844, 230, 'muted'],
  [184, 844, 170, 'dark'],
  [368, 844, 280, 'muted'],
  [662, 844, 190, 'dark'],
  [-120, 754, 210, 'dark'],
  [104, 754, 260, 'muted'],
  [378, 754, 130, 'light'],
  [522, 754, 290, 'dark'],
  [-40, 664, 150, 'muted'],
  [124, 664, 220, 'dark'],
  [358, 664, 240, 'muted'],
  [612, 664, 200, 'dark'],
  [-90, 574, 270, 'dark'],
  [194, 574, 150, 'pink'],
  [358, 574, 230, 'dark'],
  [602, 574, 200, 'muted'],
  [-20, 484, 200, 'muted'],
  [194, 484, 120, 'dark'],
  [328, 484, 270, 'accent'],
  [612, 484, 200, 'dark'],
  [170, 394, 160, 'dark'],
  [344, 394, 210, 'muted'],
  [568, 394, 230, 'dark'],
  [330, 304, 130, 'white'],
  [474, 304, 250, 'muted'],
  [540, 214, 240, 'dark'],
]

const mobileBars: Bar[] = [
  [-30, 74, 110, 'muted'],
  [86, 74, 150, 'dark'],
  [242, 74, 70, 'muted'],
  [318, 74, 110, 'dark'],
  [-60, 40, 120, 'dark'],
  [66, 40, 64, 'accent'],
  [136, 40, 120, 'muted'],
  [-20, 6, 90, 'muted'],
  [76, 6, 44, 'pink'],
]

type Props = {
  layout: 'desktop' | 'mobile'
  className?: string
}

export const SignInArt = ({ layout, className }: Props) =>
  layout === 'desktop' ? (
    <svg
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
      viewBox="0 0 720 920"
      className={clsx(classes.desktop, className)}
    >
      {desktopBars.map(([x, y, width, tone]) => (
        <rect
          key={`${x},${y}`}
          x={x}
          y={y}
          width={width}
          height="76"
          rx="7"
          className={classes[tone]}
        />
      ))}
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 102"
      preserveAspectRatio="xMinYMax slice"
      className={clsx(classes.mobile, className)}
    >
      {mobileBars.map(([x, y, width, tone]) => (
        <rect
          key={`${x},${y}`}
          x={x}
          y={y}
          width={width}
          height="28"
          rx="3"
          className={classes[tone]}
        />
      ))}
    </svg>
  )
