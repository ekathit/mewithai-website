import {createHostedGateway} from '../server/hosted-gateway.mjs'
const handler=createHostedGateway({env:process.env})
export const GET=handler
export const POST=handler
