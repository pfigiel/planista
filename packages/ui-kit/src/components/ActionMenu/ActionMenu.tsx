import { Drawer, Menu, UnstyledButton } from '@mantine/core'
import { useDisclosure, useMediaQuery } from '@mantine/hooks'
import { createContext, use, type ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import classes from './ActionMenu.module.css'

// The `desktop` mixin's width, which a stylesheet cannot hand to script.
const desktopQuery = '(min-width: 48em)'

type Sheet = { close: () => void }

// Set inside the bottom panel, where an item is a button of its own rather than Mantine's menu item.
const SheetContext = createContext<Sheet | null>(null)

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
    <UnstyledButton data-surface className={classes.sheetItem} onClick={choose}>
      <Icon name={icon} />
      {children}
    </UnstyledButton>
  )
}

/** A popup of actions on a wide screen, and a panel rising from the bottom on a phone. */
const ActionMenuRoot = ({ label, title, closeLabel, trigger, children }: Props) => {
  const desktop = useMediaQuery(desktopQuery, true, { getInitialValueInEffect: false })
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
          content: classes.sheet,
          header: classes.sheetHeader,
          title: classes.sheetTitle,
          close: classes.sheetClose,
          body: classes.sheetBody,
        }}
        onClose={sheet.close}
      >
        <SheetContext value={{ close: sheet.close }}>{children}</SheetContext>
      </Drawer>
    </>
  )
}

export const ActionMenu = Object.assign(ActionMenuRoot, { Item })
