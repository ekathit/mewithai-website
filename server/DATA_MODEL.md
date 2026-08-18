# MeWithAI.store local data model

This local-first V1 persists a small JSON store at `data/store.local.json` (ignored by Git). It is intentionally not an ERP or a production database.

## Product

- `id`, `title`, `price`, `currency`
- `active`, `availability`
- `stockMode` (`unlimited` or `tracked`), `stock`

## Customer

- `id`, `name`, `email`, `phone`
- `shippingAddress` (`address`, `province`, `postcode`)
- `createdAt`

## Order

- `id`, `number`, `customerId`, `items`
- `quantity`, `subtotal`, `shippingAmount`, `totalAmount`
- `paymentStatus` (`awaiting_payment`, `paid`, `failed`, `refunded`)
- `orderStatus` (`new`, `awaiting_payment`, `paid`, `preparing`, `shipped`, `completed`, `cancelled`)
- `createdAt`

## OrderItem

Stored inside each order for V1. A database migration should split this into its own table with `orderId`, `productId`, `title`, `unitPrice`, and `quantity`.

## Inquiry

Reserved in the store as an empty collection for a future contact form. It should hold `id`, `name`, `email`, `message`, `source`, `status`, and `createdAt`.

## Later, not now

`Lead`, `Project`, and `Automation` should be separate bounded models when their actual workflows are defined. They are deliberately not added to the V1 UI or API.

## Production migration path

Move JSON persistence into a private database, use a server-side session store, hash administrator passwords, and integrate a payment provider only after its credentials and fulfillment rules are approved.
