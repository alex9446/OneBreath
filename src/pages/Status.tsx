import { createResource, Match, Show, Switch, type Component } from 'solid-js'
import { getDateLocaleIT } from '../utils/mixed'
import { useSupabase } from '../utils/supabaseContext'
import { useUserId } from '../utils/userIdContext'
import { getGroupPayInfo, userStatus } from '../utils/mixed.supabase'
import Title from '../components/Title'
import SuspenseWithError from '../components/SuspenseWithError'
import DownloadCertButton from '../components/DownloadCertButton'
import FakeButton from '../components/FakeButton'
import GoBack from '../components/GoBack'
import './Status.sass'

type ExpirationProps = {
  status: {
    notfound: boolean
    expired: boolean
    almostExpired: boolean
  } | undefined
  date: string | undefined
}
const ExpirationInfo: Component<ExpirationProps> = (props) => {
  const date = () => props.date && getDateLocaleIT(props.date)

  return (
    <p>
      <Switch fallback={
        `Scadrà il ${date()}`
      }>
        <Match when={props.status?.expired}>
          Scaduto il {date()}
        </Match>
        <Match when={props.status?.almostExpired}>
          Scadrà a breve, il {date()}
        </Match>
        <Match when={props.status?.notfound}>
          Non presente
        </Match>
      </Switch>
    </p>
  )
}

const Status = () => {
  const supabaseClient = useSupabase()
  const userId = useUserId()

  const [status] = createResource(() => userStatus(supabaseClient, userId))
  const [groupPayInfo] = createResource(() => getGroupPayInfo(supabaseClient))

  return (<>
    <Title>Stato profilo</Title>
    <main id='status-page'>
      <SuspenseWithError>
        <article classList={status()?.certificate}>
          <h3>Stato certificato</h3>
          <ExpirationInfo status={status()?.certificate}
                          date={status()?.certificateExpiration} />
          <Show when={status()?.certificate.notfound === false}>
            <DownloadCertButton userId={userId} />
          </Show>
          <FakeButton href='/sportexam/uploadcertificate'>Carica certificato</FakeButton>
        </article>
        <hr />
        <Show when={groupPayInfo()?.hasToPayPool} fallback={
          <article class='notneed'>
            <h3>Pagamento piscina non necessario</h3>
            <p>Per il gruppo {groupPayInfo()?.name} non è previsto il pagamento della piscina</p>
          </article>
        }>
          <article classList={status()?.payment}>
            <h3>Stato pagamento piscina</h3>
            <ExpirationInfo status={status()?.payment}
                            date={status()?.paymentExpiration} />
            <FakeButton href='/payments/poolpayment'>Conferma pagamento piscina</FakeButton>
          </article>
        </Show>
      </SuspenseWithError>
    </main>
    <nav>
      <GoBack />
    </nav>
  </>)
}

export default Status
