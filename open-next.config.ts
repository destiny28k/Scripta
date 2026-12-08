import { defineCloudflareConfig } from '@opennextjs/cloudflare'

const config = defineCloudflareConfig()

// `pnpm run build` runs OpenNext, which runs this to build Next.js itself
// (avoids recursion, since "build" now points at OpenNext).
export default { ...config, buildCommand: 'pnpm run build:next' }
