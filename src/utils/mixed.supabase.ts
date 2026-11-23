import type { SupabaseClientDB } from '@shared/shortcut.types'
import type { Enums, Json, Tables } from '@shared/database.types'
import { downloadBlob, getGroupFromLS, setAdminInLS, setGroupInLS, userStatusRaw } from './mixed'
import { getGroupNameById, groupsById } from './fetchGroups'

export const fillLocalStorage = async (supabaseClient: SupabaseClientDB, userId: string) => {
  const profileProm = supabaseClient.from('profiles')
    .select('group_id').eq('id', userId).single()
  const adminProm = supabaseClient.from('admins')
    .select('level').eq('id', userId).maybeSingle()
  const [profile, admin] = await Promise.all([profileProm, adminProm])

  if (profile.error) throw profile.error.message
  if (admin.error) throw admin.error.message

  setGroupInLS(profile.data.group_id)
  setAdminInLS(admin.data?.level ?? 0)
}

type ContactByZone = {
  zone: Enums<'zones'>,
  contacts: Omit<Tables<'sportexam_contacts'>, 'id'>[]
}
export const contactsByZone = async (supabaseClient: SupabaseClientDB) => {
  const { data: contacts, error } = await supabaseClient.from('sportexam_contacts')
    .select('name,phone_number,notes,zone').order('id')
  if (error) throw error.message

  return Object.values(contacts.reduce((acc, contact) => {
    if (!acc[contact.zone]) acc[contact.zone] = {zone: contact.zone, contacts: [contact]}
    else acc[contact.zone].contacts.push(contact)
    return acc
  }, {} as Record<ContactByZone['zone'], ContactByZone>))
}

export const userStatus = async (supabaseClient: SupabaseClientDB, userId: string) => {
  const certificateProm = supabaseClient.from('certificates')
    .select('expiration').eq('user_id', userId).maybeSingle()
  const paymentProm = supabaseClient.from('payments')
    .select('expiration').eq('user_id', userId).maybeSingle()
  const [certificate, payment] = await Promise.all([certificateProm, paymentProm])

  return userStatusRaw(certificate.data?.expiration, payment.data?.expiration)
}

export const profilesWithStatus = async (supabaseClient: SupabaseClientDB) => {
  const profilesProm = supabaseClient.from('profiles')
    .select('id,first_name,last_name,group_id').order('first_name').order('last_name')
  const certificatesProm = supabaseClient.from('certificates').select('user_id,expiration')
  const paymentsProm = supabaseClient.from('payments').select('user_id,expiration')
  const subscriptionsProm = supabaseClient.from('subscriptions').select('user_id')

  const [profiles, certificates, payments, subscriptions] = await Promise.all(
    [profilesProm, certificatesProm, paymentsProm, subscriptionsProm]
  )
  if (profiles.error) throw profiles.error.message
  if (certificates.error) throw certificates.error.message
  if (payments.error) throw payments.error.message
  if (subscriptions.error) throw subscriptions.error.message

  const certificateByUserId = new Map(certificates.data.map((certificate) => (
    [certificate.user_id, certificate.expiration]
  )))
  const paymentByUserId = new Map(payments.data.map((payment) => (
    [payment.user_id, payment.expiration]
  )))
  const subscriptionsUserIds = new Set(subscriptions.data.map((sub) => sub.user_id))
  const groups = await groupsById(supabaseClient)

  return profiles.data.map((profile) => ({
    ...profile,
    groupName: getGroupNameById(profile.group_id, groups),
    status: userStatusRaw(certificateByUserId.get(profile.id), paymentByUserId.get(profile.id)),
    hasSubscription: subscriptionsUserIds.has(profile.id)
  }))
}

export const getCertificateUrl = async (supabaseClient: SupabaseClientDB,
                                        path: string, downloadName?: string) => {
  const { data } = await supabaseClient.storage.from('certificates')
    .createSignedUrl(path, 900, { download: downloadName ?? true }) // 900 seconds == 15 minutes
  return data?.signedUrl
}

export const downloadCertificate = async (supabaseClient: SupabaseClientDB,
                                          path: string, downloadName?: string) => {
  const { data, error } = await supabaseClient.storage.from('certificates').download(path)
  if (error) throw error.message
  return downloadBlob(data, downloadName ?? path.split('/').pop() ?? path)
}

export const silentTrackEvent = async (supabaseClient: SupabaseClientDB, userId: string,
                                       eventName: string, metadata: Json = null) => {
  try {
    await supabaseClient.from('tracking_events').insert([
      { user_id: userId, event_name: eventName, metadata }
    ])
  } catch {
    // deliberately empty
  }
}

export const getGroupPayInfo = async (supabaseClient: SupabaseClientDB) => {
  const groupId = getGroupFromLS()
  const groups = await groupsById(supabaseClient)
  const name = getGroupNameById(groupId, groups)
  const hasToPayPool = name.startsWith('Allenamenti')
  return { name, hasToPayPool }
}
