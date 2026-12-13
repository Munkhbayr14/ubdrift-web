import { defineCloudflareConfig } from '@opennextjs/cloudflare/config'
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache'
import d1NextTagCache from '@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache'

// Data cache (unstable_cache): утгууд R2-д, revalidateTag-ийн тэмдэглэл D1-д.
// Binding-ууд wrangler.jsonc-д: NEXT_INC_CACHE_R2_BUCKET, NEXT_TAG_CACHE_D1.
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  tagCache: d1NextTagCache,
})
