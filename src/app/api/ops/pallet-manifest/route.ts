import { requireOpsRole } from '@/lib/ops/api-helpers'
import { query } from '@/lib/db/mysql'

// Per-pallet manifest (TID, item description, GMV) — fetched on demand when a
// pallet's manifest is expanded, rather than eagerly for every pallet ever made on
// every /recovery/batches page load (that used to be one unbounded, ever-growing
// `parcel where pallet_id is not null` scan feeding every row's worth of manifest
// data up front, most of which nobody ever looked at).
export async function GET(request: Request) {
  const auth = await requireOpsRole(['recovery_team', 'finance_team', 'owner'])
  if (!auth.ok) return auth.response

  const palletIdRaw = new URL(request.url).searchParams.get('pallet_id')
  const palletId = palletIdRaw ? Number(palletIdRaw) : NaN
  if (!Number.isInteger(palletId)) return Response.json({ ok: false, error: 'invalid_pallet_id' })

  const items = await query<{ tid: string; effective_value: number | null; manual_value_item_description: string | null }>(
    'select tid, effective_value, manual_value_item_description from parcel where pallet_id = ?',
    [palletId]
  )

  return Response.json({
    ok: true,
    items: items.map((i) => ({
      tid: i.tid,
      description: i.manual_value_item_description,
      gmv: Number(i.effective_value) || 0,
    })),
  })
}
