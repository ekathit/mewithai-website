import { services } from './services.mjs'

export function serviceFragment(id) {
 return services.some(service => service.id === id) ? `#service-${id}` : null
}
export function serviceIndexFromHash(hash) {
 return services.findIndex(service => serviceFragment(service.id) === hash)
}
