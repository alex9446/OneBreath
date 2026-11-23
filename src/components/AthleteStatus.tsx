import { createResource, Show } from 'solid-js'
import { A } from '@solidjs/router'
import { useSupabase } from '../utils/supabaseContext'
import { useUserId } from '../utils/userIdContext'
import { getGroupPayInfo, userStatus } from '../utils/mixed.supabase'
import { mdiCashSync, mdiClipboardPulseOutline } from '../utils/iconPaths'
import Icon from './Icon'
import './AthleteStatus.sass'

const AthleteStatus = () => {
  const supabaseClient = useSupabase()
  const userId = useUserId()

  const [status] = createResource(() => userStatus(supabaseClient, userId))
  const [groupPayInfo] = createResource(() => getGroupPayInfo(supabaseClient))

  return (
    <A href='/status'
       class='athlete-status'
       classList={groupPayInfo()?.hasToPayPool ? status()?.global : status()?.certificate}>
      <p>Stato profilo:</p>
      <Icon path={mdiClipboardPulseOutline} title='stato certificato'
            classList={status()?.certificate} />
      <Show when={groupPayInfo()?.hasToPayPool}>
        <Icon path={mdiCashSync} title='stato pagamento piscina'
              classList={status()?.payment} />
      </Show>
    </A>
  )
}

export default AthleteStatus
