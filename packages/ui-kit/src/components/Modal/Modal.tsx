import { Modal as MantineModal } from '@mantine/core'
import clsx from 'clsx'
import type { KeyboardEvent, ReactNode } from 'react'
import { IconButton } from '../IconButton'
import classes from './Modal.module.css'

export type Props = {
  opened: boolean
  /** Read out as the window's name; the content shows its own heading. */
  label: string
  closeLabel: string
  /** Slots for a call site sizing the window differently, such as a narrow one. */
  classNames?: { content?: string }
  children: ReactNode
  onClose: () => void
}

/** A large window over the page on a wide screen, closed by its button, Escape or the backdrop. */
export const Modal = ({ opened, label, closeLabel, classNames, children, onClose }: Props) => {
  // A field that uses Escape itself, such as one restoring what it held, prevents the default; a
  // dropdown marks itself the way Mantine's own Escape handling expects.
  const closeOnEscape = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement

    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      target.dataset.mantineStopPropagation !== 'true'
    )
      onClose()
  }

  return (
    <MantineModal.Root
      opened={opened}
      size="auto"
      closeOnEscape={false}
      // Through the root, which gives each part its own class; a part's `className` also reaches
      // the inner wrapper Mantine positions the window with.
      classNames={{
        overlay: classes.overlay,
        content: clsx(classes.content, classNames?.content),
        body: classes.body,
      }}
      onClose={onClose}
    >
      <MantineModal.Overlay />
      <MantineModal.Content aria-label={label}>
        {/* Mantine's content drops `onKeyDown`, so a wrapper with no box of its own listens. */}
        <div role="none" className={classes.keys} onKeyDown={closeOnEscape}>
          <span className={classes.close}>
            <IconButton label={closeLabel} icon="close" onClick={onClose} />
          </span>
          <MantineModal.Body>{children}</MantineModal.Body>
        </div>
      </MantineModal.Content>
    </MantineModal.Root>
  )
}
