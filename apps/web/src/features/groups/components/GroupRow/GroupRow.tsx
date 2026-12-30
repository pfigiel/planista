import { useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton, TextInput, useConfirm } from '@planista/ui-kit'
import { RequestError } from '@/api/requests'
import { useFilters } from '@/features/filters/contexts/filters-context'
import type { Group } from '@/features/groups/api/groups'
import { useGroupActions, type GroupKind } from '@/features/groups/api/use-group-actions'
import { LabelChip } from '@/features/groups/components/LabelChip'
import { ProjectName } from '@/features/groups/components/ProjectName'
import classes from './GroupRow.module.css'

type Props = {
  kind: GroupKind
  group: Group
}

/** A project or label with how many tasks use it, renamed in place or deleted after asking. */
export const GroupRow = ({ kind, group }: Props) => {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const { filters, setFilters } = useFilters()
  const { rename, remove } = useGroupActions(kind)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(group.name)
  const [taken, setTaken] = useState(false)
  // Enter then leaving the field would otherwise save twice.
  const saving = useRef(false)

  const stop = () => {
    setEditing(false)
    setTaken(false)
  }

  const cancel = () => {
    setName(group.name)
    stop()
  }

  const save = async () => {
    const trimmed = name.trim()

    if (saving.current) return
    if (trimmed === '' || trimmed === group.name) return cancel()

    saving.current = true

    try {
      await rename.mutateAsync({ id: group.id, name: trimmed })
      setName(trimmed)
      stop()
    } catch (error) {
      if (error instanceof RequestError && error.code === 'NAME_TAKEN') setTaken(true)
      else cancel()
    } finally {
      saving.current = false
    }
  }

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') void save()
    else if (event.key === 'Escape') cancel()
  }

  const drop = async () => {
    const agreed = await confirm({
      title: t(`groups.${kind}.deleteTitle`, { name: group.name }),
      text: t(`groups.${kind}.deleteText`, { count: group.taskCount }),
      yes: t('groups.delete'),
      no: t('tasks.cancel'),
    })

    if (!agreed) return

    remove.mutate(group.id)

    if (kind === 'projects' && filters.projectId === group.id) setFilters({ projectId: null })
    if (kind === 'labels' && filters.labelId === group.id) setFilters({ labelId: null })
  }

  if (editing)
    return (
      <li className={classes.root}>
        <TextInput
          label={t('groups.name')}
          hiddenLabel
          focusOnMount
          value={name}
          error={taken ? t(`groups.${kind}.taken`) : undefined}
          className={classes.field}
          onChange={setName}
          onBlur={() => void save()}
          onKeyDown={handleKey}
        />
        <IconButton label={t('groups.save')} icon="check" onClick={() => void save()} />
      </li>
    )

  return (
    <li className={classes.root}>
      <span className={classes.name}>
        {kind === 'projects' ? <ProjectName project={group} /> : <LabelChip label={group} />}
      </span>
      <span className={classes.count}>{t('groups.taskCount', { count: group.taskCount })}</span>
      <span className={classes.actions}>
        <IconButton
          label={t('groups.edit', { name: group.name })}
          icon="pencil"
          onClick={() => setEditing(true)}
        />
        <IconButton
          label={t('groups.deleteLabel', { name: group.name })}
          icon="trash"
          onClick={() => void drop()}
        />
      </span>
    </li>
  )
}
