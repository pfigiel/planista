import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, IconButton, LinkButton, SearchPicker, Select } from '@planista/ui-kit'
import { RequestError } from '@/api/requests'
import { linkKinds, type Link, type LinkKind } from '@/features/links/api/links'
import type { TaskLookups } from '@/features/tasks/hooks/use-task-lookups'
import classes from './LinkList.module.css'

// The row being added, which has no link yet.
const newRow = 'new'

// Refusals the API names, each with its own message; anything else gets the general one.
const refusals = ['LOOP', 'ALREADY_LINKED', 'PARENT_AND_SUBTASK'] as const

type Props = {
  links: Link[]
  /** Tasks the search leaves out besides those linked already: the task itself, its parent and
   * subtasks. */
  excludedIds: number[]
  lookups: TaskLookups
  /** Saves a new link or a change to one, throwing a `RequestError` when the API refuses it. */
  onSave: (kind: LinkKind, otherId: number, link: Link | undefined) => Promise<void>
  onRemove: (link: Link) => void
}

/** The tasks this one blocks, is blocked by or relates to, each row changed or removed in place. */
export const LinkList = ({ links, excludedIds, lookups, onSave, onRemove }: Props) => {
  const { t } = useTranslation()
  const [adding, setAdding] = useState<LinkKind>()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const excluded = new Set([...excludedIds, ...links.map((link) => link.taskId)])

  const options = [...lookups.tasks.values()]
    .filter((other) => !excluded.has(other.id))
    .sort(
      (a, b) =>
        Number(a.status === 'done') - Number(b.status === 'done') ||
        a.title.localeCompare(b.title, 'pl'),
    )
    .map((other) => ({
      value: String(other.id),
      label: other.title,
      detail: t(`tasks.status.${other.status}`),
    }))

  const save = async (row: string, kind: LinkKind, otherId: number, link?: Link) => {
    try {
      await onSave(kind, otherId, link)
      setErrors(({ [row]: _saved, ...rest }) => rest)

      if (link === undefined) setAdding(undefined)
    } catch (error) {
      const code = error instanceof RequestError ? error.code : undefined
      const refusal = refusals.find((known) => known === code)

      setErrors((current) => ({
        ...current,
        [row]: t(refusal === undefined ? 'links.failed' : `links.refused.${refusal}`),
      }))
    }
  }

  const remove = (link: Link) => {
    onRemove(link)
    setErrors(({ [link.id]: _removed, ...rest }) => rest)
  }

  const kindOptions = linkKinds.map((kind) => ({ value: kind, label: t(`links.kinds.${kind}`) }))

  const rowOf = (row: string, kind: LinkKind, link: Link | undefined) => (
    <div key={row} className={classes.item}>
      <div className={classes.row}>
        <Select
          label={t('links.kind')}
          options={kindOptions}
          value={kind}
          className={classes.kind}
          classNames={{ label: classes.hiddenLabel }}
          // Only the kinds above can come back.
          onChange={(next) =>
            link === undefined
              ? setAdding(next as LinkKind)
              : void save(row, next as LinkKind, link.taskId, link)
          }
        />
        <SearchPicker
          label={t('links.task')}
          shown={
            link === undefined
              ? undefined
              : { label: link.task.title, detail: t(`tasks.status.${link.task.status}`) }
          }
          prompt={t('links.choose')}
          options={options}
          searchLabel={t('links.search')}
          nothingFound={t('links.nothingFound')}
          invalid={errors[row] !== undefined}
          className={classes.task}
          onChange={(otherId) => void save(row, kind, Number(otherId), link)}
        />
        <span className={classes.remove}>
          <IconButton
            label={
              link === undefined
                ? t('links.removeEmpty')
                : t('links.remove', { title: link.task.title })
            }
            icon="close"
            onClick={() => (link === undefined ? setAdding(undefined) : remove(link))}
          />
        </span>
      </div>
      {errors[row] === undefined ? null : (
        <p role="alert" className={classes.error}>
          {errors[row]}
        </p>
      )}
    </div>
  )

  return (
    <section className={classes.root}>
      <h3 className={classes.heading}>{t('links.title')}</h3>
      {links.length === 0 && adding === undefined ? null : (
        <div className={classes.rows}>
          {links.map((link) => rowOf(String(link.id), link.kind, link))}
          {adding === undefined ? null : rowOf(newRow, adding, undefined)}
        </div>
      )}
      {adding === undefined ? (
        <div>
          <LinkButton onClick={() => setAdding('blocked_by')}>
            <span className={classes.add}>
              <Icon name="plus" />
              {t('links.add')}
            </span>
          </LinkButton>
        </div>
      ) : null}
    </section>
  )
}
