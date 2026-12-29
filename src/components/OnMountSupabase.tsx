import { onCleanup, onMount } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { useSupabase } from '../utils/supabaseContext'
import { useUserId } from '../utils/userIdContext'
import { silentSubscriptionUpdate } from '../utils/subscribeUser'

export const GenericOnMount = () => {
  const supabaseClient = useSupabase()
  const navigate = useNavigate()

  onMount(() => {
    const authState = supabaseClient.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') navigate('/login')
    })

    onCleanup(() => { authState.data.subscription.unsubscribe() })
  })

  return null
}

export const LoggedOnMount = () => {
  const supabaseClient = useSupabase()
  const userId = useUserId()

  onMount(() => {
    const pageLoaded = () => {
      silentSubscriptionUpdate(supabaseClient, userId)
    }

    window.addEventListener('load', pageLoaded)
    onCleanup(() => { window.removeEventListener('load', pageLoaded) })
    if (document.readyState === 'complete') {
      window.removeEventListener('load', pageLoaded)
      pageLoaded()
    }
  })

  return null
}
