import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
  type NextLink,
  type Operation,
  from,
} from '@apollo/client'
import { onError, type ErrorResponse } from '@apollo/client/link/error'

import { env } from './env'
import { getOrgSlug } from './org'

type AppErrorEventDetail = {
  title: string
  description?: string
}

function emitAppError(detail: AppErrorEventDetail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<AppErrorEventDetail>('pms:error', { detail }))
}

export function createApolloClient(): ApolloClient<unknown> {
  const httpLink = new HttpLink({
    uri: env.graphqlUrl,
    credentials: 'omit',
  })

  const orgLink = new ApolloLink((operation: Operation, forward: NextLink) => {
    const orgSlug = getOrgSlug()
    if (!orgSlug) {
      console.warn('No organization slug found, using default')
    }
    operation.setContext(({ headers = {} }) => ({
      headers: {
        ...headers,
        'x-org-slug': orgSlug || env.defaultOrgSlug,
      },
    }))
    return forward(operation)
  })

  const errorLink = onError(({ graphQLErrors, networkError }: ErrorResponse) => {
    if (graphQLErrors) {
      for (const err of graphQLErrors) {
        emitAppError({
          title: 'GraphQL error',
          description: err.message,
        })
      }
    }
    if (networkError) {
      emitAppError({
        title: 'Network error',
        description: networkError.message,
      })
    }
  })

  const cache = new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          projects: {
            merge(_existing: unknown, incoming: unknown) {
              return incoming
            },
          },
        },
      },
    },
  })

  return new ApolloClient({
    link: from([errorLink, orgLink, httpLink]),
    cache,
    connectToDevTools: true,
  })
}
