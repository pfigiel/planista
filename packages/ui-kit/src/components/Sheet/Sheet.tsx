import { Drawer, UnstyledButton } from '@mantine/core'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import classes from './Sheet.module.css'

export type Props = {
  opened: boolean
  title: string
  closeLabel: string
  children: ReactNode
  onClose: () => void
}

type OptionProps = {
  icon?: IconName
  /** Text at the far end, such as a count. */
  detail?: ReactNode
  /** The option already in effect, highlighted. */
  current?: boolean
  disabled?: boolean
  children: ReactNode
  onClick: () => void
}

const Option = ({ icon, detail, current = false, disabled, children, onClick }: OptionProps) => (
  <UnstyledButton
    data-surface
    aria-current={current || undefined}
    disabled={disabled}
    className={clsx(classes.option, current && classes.current)}
    onClick={onClick}
  >
    {icon === undefined ? null : <Icon name={icon} />}
    <span className={classes.optionLabel}>{children}</span>
    {detail === undefined ? null : <span className={classes.detail}>{detail}</span>}
  </UnstyledButton>
)

/** A panel rising from the bottom of a phone's screen, holding a short list of options. */
const SheetRoot = ({ opened, title, closeLabel, children, onClose }: Props) => (
  <Drawer
    opened={opened}
    position="bottom"
    size="auto"
    title={title}
    closeButtonProps={{
      'aria-label': closeLabel,
      icon: <Icon name="close" className={classes.closeIcon} />,
    }}
    classNames={{
      overlay: classes.overlay,
      content: classes.content,
      header: classes.header,
      title: classes.title,
      close: classes.close,
      body: classes.body,
    }}
    onClose={onClose}
  >
    {children}
  </Drawer>
)

export const Sheet = Object.assign(SheetRoot, { Option })
