interface ViteEnv {
  readonly VITE_GRAPHQL_URL?: string
  readonly VITE_DEFAULT_ORG_SLUG?: string
}

export const env = {
  graphqlUrl:
    (import.meta.env as unknown as ViteEnv).VITE_GRAPHQL_URL ??
    'http://127.0.0.1:8000/graphql/',
  defaultOrgSlug:
    (import.meta.env as unknown as ViteEnv).VITE_DEFAULT_ORG_SLUG ?? 'acme',
} as const
