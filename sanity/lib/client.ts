import { createClient, type SanityClient } from 'next-sanity'

import { retrySanityOperation } from '../../lib/sanityFetchRetry'
import { apiVersion, dataset, projectId } from '../env'

function withSanityFetchRetry(base: SanityClient): SanityClient {
  const originalFetch = base.fetch.bind(base)
  base.fetch = ((...args: Parameters<SanityClient['fetch']>) =>
    retrySanityOperation(() => originalFetch(...args))) as SanityClient['fetch']
  return base
}

export const client = withSanityFetchRetry(createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true, // Set to false if statically generating pages, using ISR or tag-based revalidation
}))

// Unpublished documents only. The public client above stays on the CDN.
export const draftClient = withSanityFetchRetry(createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN?.trim(),
  perspective: 'drafts',
}))
