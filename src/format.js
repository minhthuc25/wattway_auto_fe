export function formatPrice(amount) {
    return '$' + amount.toLocaleString('en-CA')
}

export function formatMoney(amount) { // always shows cents
    return '$' + amount.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const BODY_TYPE_NAMES = { sedan: 'Sedan', suv: 'SUV', hatchback: 'Hatchback', truck: 'Truck' }

export function formatBodyType(bodyType) { // e.g. "suv" -> "SUV"
    return BODY_TYPE_NAMES[bodyType] ?? bodyType
}

export function formatDateTime(isoString) { // e.g. "Dec 1, 2026, 3:00 p.m."
    return new Date(isoString).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' })
}
