import { Modal } from '@mantine/core'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { Button } from '../Button'
import { LinkButton } from '../LinkButton'
import classes from './Confirm.module.css'

type Question = {
  title: string
  text: string
  /** What the confirming button says, naming the action rather than "OK". */
  yes: string
  no: string
}

type Asking = Question & { answer: (yes: boolean) => void }

const ConfirmContext = createContext<((question: Question) => Promise<boolean>) | null>(null)

export type Props = {
  children: ReactNode
}

/** Holds the one confirmation window, so any action can ask before it goes ahead. */
export const ConfirmProvider = ({ children }: Props) => {
  const [asking, setAsking] = useState<Asking>()
  // Kept after closing, so the window's text stays while it fades out.
  const [shown, setShown] = useState<Question>()

  const confirm = useCallback(
    (question: Question) =>
      new Promise<boolean>((resolve) => {
        setShown(question)
        setAsking({ ...question, answer: resolve })
      }),
    [],
  )

  const answer = (yes: boolean) => {
    asking?.answer(yes)
    setAsking(undefined)
  }

  return (
    <ConfirmContext value={confirm}>
      {children}
      <Modal.Root
        opened={asking !== undefined}
        centered
        size="auto"
        zIndex={400}
        // Through the root, as `Modal` explains: a part's `className` reaches the positioning wrapper.
        classNames={{ overlay: classes.overlay, content: classes.content, body: classes.body }}
        onClose={() => answer(false)}
      >
        <Modal.Overlay />
        <Modal.Content role="alertdialog" aria-label={shown?.title}>
          <Modal.Body>
            <h2 className={classes.title}>{shown?.title}</h2>
            <p className={classes.text}>{shown?.text}</p>
            <div className={classes.actions}>
              <Button onClick={() => answer(true)}>{shown?.yes}</Button>
              <LinkButton onClick={() => answer(false)}>{shown?.no}</LinkButton>
            </div>
          </Modal.Body>
        </Modal.Content>
      </Modal.Root>
    </ConfirmContext>
  )
}

/** Asks the person to confirm, resolving to whether they did. */
export const useConfirm = () => {
  const confirm = useContext(ConfirmContext)

  if (confirm === null) throw new Error('useConfirm needs a ConfirmProvider above it')

  return confirm
}
