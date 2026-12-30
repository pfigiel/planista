import { Menu, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { createContext, use, type ReactNode } from 'react'
import { useDesktop } from '../../hooks/use-desktop'
import { Icon, type IconName } from '../Icon'
import { Sheet } from '../Sheet'
import classes from './ActionMenu.module.css'

type SheetState = { close: () => void }

// Set inside the bottom panel, where an item is one of the panel's options rather than Mantine's menu item.
const SheetContext = createContext<SheetState | null>(null)

export type Props = {
  /** Names the button and the popup it opens. */
  label: string
  /** The bottom panel's heading on a phone. */
  title: string
  closeLabel: string
  trigger: ReactNode
  children: ReactNode
}

type ItemProps = {
  icon: IconName
  children: ReactNode
  onClick: () => void
}

const Item = ({ icon, children, onClick }: ItemProps) => {
  const sheet = use(SheetContext)

  if (sheet === null)
    return (
      <Menu.Item leftSection={<Icon name={icon} />} onClick={onClick}>
        {children}
      </Menu.Item>
    )

  const choose = () => {
    sheet.close()
    onClick()
  }

  return (
    <Sheet.Option icon={icon} onClick={choose}>
      {children}
    </Sheet.Option>
  )
}

/** A popup of actions on a wide screen, and a panel rising from the bottom on a phone. */
const ActionMenuRoot = ({ label, title, closeLabel, trigger, children }: Props) => {
  const desktop = useDesktop()
  const [opened, sheet] = useDisclosure(false)

  if (desktop)
    return (
      <Menu
        position="bottom-end"
        offset={10}
        classNames={{ dropdown: classes.dropdown, item: classes.item }}
      >
        <Menu.Target>
          <UnstyledButton aria-label={label} title={label} className={classes.trigger}>
            {trigger}
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown aria-label={label}>{children}</Menu.Dropdown>
      </Menu>
    )

  return (
    <>
      <UnstyledButton
        aria-label={label}
        title={label}
        aria-haspopup="dialog"
        aria-expanded={opened}
        className={classes.trigger}
        onClick={sheet.open}
      >
        {trigger}
      </UnstyledButton>
      <Sheet opened={opened} title={title} closeLabel={closeLabel} onClose={sheet.close}>
        <SheetContext value={{ close: sheet.close }}>{children}</SheetContext>
      </Sheet>
    </>
  )
}

export const ActionMenu = Object.assign(ActionMenuRoot, { Item })
