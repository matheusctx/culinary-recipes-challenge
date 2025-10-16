import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

setActivePinia(createPinia())

config.global.mocks = {
  $t: (msg: string) => msg,
}

config.global.stubs = {
  RouterLink: true,
  RouterView: true,
}