import { createResource, Match, Show, Switch } from 'solid-js'
import { useSupabase } from '../utils/supabaseContext'
import { getGroupFromLS } from '../utils/mixed'
import { invokeAttendances } from '../utils/invokeFunctions'
import { getGroupNameById, groupsById } from '../utils/fetchGroups'
import ErrorBox from './ErrorBox'
import { DayOfWeek, DaysOfWeek } from './DayOfWeek'
import AttendanceButton from './AttendanceButton'
import './Attendance.sass'

const Attendance = () => {
  const supabaseClient = useSupabase()
  const groupId = getGroupFromLS()

  const [verify, { refetch }] = createResource(() => (
    invokeAttendances(supabaseClient, 'verify', groupId)
  ))

  const [groups] = createResource(() => groupsById(supabaseClient))
  const groupName = (id: number) => getGroupNameById(id, groups() ?? {})

  return (
    <Show keyed when={verify()?.code === 200 && verify()?.extra} fallback={
      <Show when={verify.loading} fallback={<ErrorBox>{verify()?.message}</ErrorBox>}>
        <p>Caricamento presenza...</p>
      </Show>
    }>
      {(extraUnion) => (
        <Switch fallback={<ErrorBox>Stato non previsto! Avvisare staff</ErrorBox>}>
          <Match when={extraUnion.state === 'already-set' && extraUnion}>
            {(extra) => (<>
              <p>Presenza di <DayOfWeek day={extra().daySetted} /> a {groupName(extra().groupSetted)} confermata!</p>
              <AttendanceButton action='remove' groupId={groupId} refetch={refetch}
                                pendingLabel='Annullo...' label='Annulla' />
            </>)}
          </Match>
          <Match when={extraUnion.state === 'day-not-allowed' && extraUnion}>
            {(extra) => (<>
              <p>Segnatura presenza a {groupName(groupId)} non attiva.</p>
              <Show when={extra().allowedDays.length > 0}>
                <p class='more-info'>
                  <Show when={extra().isMidweekHoliday} fallback={<>
                    Ritorna qui nei seguenti giorni: <DaysOfWeek days={extra().allowedDays} />.<br />
                    Dalle ore {extra().startTime} avrai {extra().openingTime}H di tempo per segnarti!
                  </>}>
                    Il giorno per cui segneresti la presenza risulta essere un festivo con piscina chiusa.
                  </Show>
                </p>
              </Show>
            </>)}
          </Match>
          <Match when={extraUnion.state === 'settable' && extraUnion}>
            {(extra) => (<>
              <p>Eri presente <DayOfWeek day={extra().dayOfWeek} /> a {groupName(groupId)}?</p>
              <AttendanceButton action='set' groupId={groupId} refetch={refetch}
                                pendingLabel='Invio...' label='Si' />
            </>)}
          </Match>
        </Switch>
      )}
    </Show>
  )
}

export default Attendance
