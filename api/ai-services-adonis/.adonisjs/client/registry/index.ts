/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'recipes.book': {
    methods: ["POST"],
    pattern: '/recipes/book',
    tokens: [{"old":"/recipes/book","type":0,"val":"recipes","end":""},{"old":"/recipes/book","type":0,"val":"book","end":""}],
    types: placeholder as Registry['recipes.book']['types'],
  },
  'recipes.generate': {
    methods: ["POST"],
    pattern: '/recipes/generate',
    tokens: [{"old":"/recipes/generate","type":0,"val":"recipes","end":""},{"old":"/recipes/generate","type":0,"val":"generate","end":""}],
    types: placeholder as Registry['recipes.generate']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
