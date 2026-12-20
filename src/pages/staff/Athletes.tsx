import { createMemo, createResource, createSignal, For, Show } from 'solid-js'
import { useParams } from '@solidjs/router'
import { useSupabase } from '../../utils/supabaseContext'
import { profilesWithStatus } from '../../utils/mixed.supabase'
import Title from '../../components/Title'
import GroupFilter from '../../components/GroupFilter'
import SegmentedControl from '../../components/SegmentedControl'
import AthleteCard from '../../components/AthleteCard'
import Athlete from './athletes/Athlete'
import GoBack from '../../components/GoBack'

const Athletes = () => {
  const supabaseClient = useSupabase()
  const params = useParams()
  const [selectedGroup, setSelectedGroup] = createSignal(0)
  const [validCertificates, setValidCertificates] = createSignal<boolean | null>(null)
  const [validPayments, setValidPayments] = createSignal<boolean | null>(null)
  const [validSubscriptions, setValidSubscriptions] = createSignal<boolean | null>(null)

  const [profiles] = createResource(() => profilesWithStatus(supabaseClient))

  const [admins, { refetch }] = createResource(async () => {
    const { data: admins } = await supabaseClient.from('admins').select('id')
    return new Set(admins?.map((admin) => admin.id) ?? [])
  })

  const matchesFilter = (filter: boolean | null, value: boolean) => (
    filter === null || filter === value
  )

  const filteredProfiles = createMemo(() => profiles()?.filter((profile) => (
    (selectedGroup() === 0 || selectedGroup() === profile.group_id) &&
    matchesFilter(validCertificates(), profile.status.certificate.valid) &&
    matchesFilter(validPayments(), profile.status.payment.valid) &&
    matchesFilter(validSubscriptions(), profile.hasSubscription)
  )) ?? [])

  const profileById = (id: string) => profiles()?.find((p) => p.id === id)
  const isAdmin = (id: string) => admins()?.has(id) ?? false

  const handleFiltersReset = () => {
    setSelectedGroup(0)
    setValidCertificates(null)
    setValidPayments(null)
    setValidSubscriptions(null)
  }

  return (<>
    <Title>Area staff &gt; Atleti</Title>
    <Show when={params['id']} fallback={
      <main id='athletes-page' style='gap: 10px'>
        <GroupFilter profiles={profiles() ?? []} set={setSelectedGroup}
                     defaultOption={selectedGroup()} />
        <SegmentedControl title='Certificati' options={['Tutti', 'Scaduti', 'Validi']}
                          currentValue={validCertificates} set={setValidCertificates} />
        <SegmentedControl title='Pagamenti' options={['Tutti', 'Scaduti', 'Regolari']}
                          currentValue={validPayments} set={setValidPayments} />
        <SegmentedControl title='Notifiche' options={['Tutte', 'Disattivate', 'Attivate']}
                          currentValue={validSubscriptions} set={setValidSubscriptions} />
        <button onClick={handleFiltersReset} style='color: black; background-color: #e9e9ed'>
          ↺ Reset filtri
        </button>
        <p>Atleti trovati: {filteredProfiles().length}</p>
        <For each={filteredProfiles()} fallback={
          <p>{profiles.loading ? 'Caricamento atleti...' : 'Nessun atleta trovato'}</p>
        }>
          {(profile) => <AthleteCard profile={profile} isAdmin={isAdmin(profile.id)} />}
        </For>
      </main>
    }>
      {(userId) => (
        <Show when={profileById(userId())}>
          {(profile) => (
            <Athlete profile={profile()} detail={params['detail']}
                     admin={isAdmin(userId())} adminsRefetch={refetch} />
          )}
        </Show>
      )}
    </Show>
    <nav>
      <GoBack />
    </nav>
  </>)
}

export default Athletes
