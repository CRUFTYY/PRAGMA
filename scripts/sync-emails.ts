import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // NOTE: We need the service role key for this

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function syncEmails() {
    console.log('Starting email synchronization...')

    const { data: { users }, error: authError } = await supabase.auth.admin.listUsers()

    if (authError) {
        console.error('Error listing users:', authError)
        return
    }

    console.log(`Found ${users.length} users in Auth. Updating profiles...`)

    for (const authUser of users) {
        const { error: updateError } = await supabase
            .from('profiles')
            .update({ email: authUser.email })
            .eq('id', authUser.id)

        if (updateError) {
            console.error(`Error updating profile for ${authUser.id}:`, updateError)
        } else {
            console.log(`Updated email for user ${authUser.id}: ${authUser.email}`)
        }
    }

    console.log('Sync complete.')
}

syncEmails()
toxicology
