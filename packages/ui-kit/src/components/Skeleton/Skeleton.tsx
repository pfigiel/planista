import { Skeleton as MantineSkeleton } from '@mantine/core'
import classes from './Skeleton.module.css'

export type Props = {
  /** Sizes the block to what it stands in for. */
  className?: string
}

/** A pulsing block standing in for content still loading. */
export const Skeleton = ({ className }: Props) => (
  <MantineSkeleton className={className} classNames={{ root: classes.root }} />
)
