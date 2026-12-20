import { For, type Component, type Setter } from 'solid-js'
import type { Tables } from '@shared/database.types'
import './GroupFilter.sass'

type Profile = Pick<Tables<'profiles'>, 'group_id'> & { groupName: string }
type GroupFilterProps = {
  defaultOption: number
  profiles: Profile[]
  set: Setter<number>
}

const GroupFilter: Component<GroupFilterProps> = (props) => {
  const groups = () => [...new Map(
    props.profiles.map(profile => [profile.group_id, profile.groupName])
  )].sort(([a], [b]) => a - b)

  return (
    <div class='group-filter'>
      <p>Gruppo</p>
      <select required value={props.defaultOption}
              onInput={(e) => props.set(parseInt(e.currentTarget.value))}>
        <option value={0}>Tutti i gruppi</option>
        <For each={groups()}>
          {([groupId, groupName]) => (
            <option value={groupId}>{groupName}</option>
          )}
        </For>
      </select>
    </div>
  )
}

export default GroupFilter
