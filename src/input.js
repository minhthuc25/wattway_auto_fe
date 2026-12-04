const HTML_TAGS = /<[^>]*>/g
const SCRIPT_PROTOCOL = /\b(?:javascript|vbscript|data)\s*:/gi

function removeControlCharacters(value) {
    return Array.from(value, (character) => {
        const code = character.charCodeAt(0)
        const allowed = code === 9 || code === 10 || code === 13 || code > 31
        return allowed && code !== 127 ? character : ''
    }).join('')
}

export function sanitizeText(value, maxLength = 10000) {
    if (typeof value !== 'string') {
        return value
    }

    return removeControlCharacters(value.normalize('NFKC'))
        .replace(HTML_TAGS, '')
        .replace(SCRIPT_PROTOCOL, '')
        .trim()
        .slice(0, maxLength)
}

export function sanitizeDigits(value, maxLength = 64) {
    if (typeof value !== 'number') {
        return String(value ?? '').replace(/[^0-9]/g, '').slice(0, maxLength)
    }
    return Number.isFinite(value) ? value : ''
}

export function sanitizeInput(value, maxLength) {
    if (typeof value === 'string') {
        return sanitizeText(value, maxLength)
    }
    if (Array.isArray(value)) {
        return value.map((item) => sanitizeInput(item, maxLength))
    }
    if (value && typeof value === 'object') {
        return sanitizePayload(value)
    }
    return value
}

export function sanitizePayload(value) {
    if (typeof value === 'string') {
        return sanitizeText(value)
    }
    if (typeof value !== 'object' || value === null) {
        return value
    }
    if (Array.isArray(value)) {
        return value.map(sanitizePayload)
    }

    const digitFields = new Set([
        'vehicleId', 'quantity', 'rating', 'year', 'commuteKm', 'budget',
        'number', 'cvv', 'price', 'downPayment', 'rate', 'months',
        'kmPerYear', 'gasCarLPer100Km', 'gasPricePerL', 'electricityPricePerKwh'
    ])
    const preservedFields = new Set(['password', 'token', 'cardNumber'])
    const result = {}

    for (const [key, fieldValue] of Object.entries(value)) {
        if (preservedFields.has(key)) {
            result[key] = typeof fieldValue === 'string'
                ? removeControlCharacters(fieldValue).slice(0, 1024)
                : fieldValue
        } else if (digitFields.has(key)) {
            result[key] = sanitizeDigits(fieldValue)
        } else {
            result[key] = sanitizePayload(fieldValue)
        }
    }
    return result
}

export function sanitizeApiPath(path) {
    if (typeof path !== 'string' || !path.startsWith('/') || /^\/\//.test(path)) {
        throw new TypeError('Invalid API path')
    }

    const cleanPath = removeControlCharacters(path)
    SCRIPT_PROTOCOL.lastIndex = 0
    if (/[<>"'`]/.test(cleanPath) || SCRIPT_PROTOCOL.test(cleanPath)) {
        throw new TypeError('API path contains unsafe characters')
    }
    return cleanPath
}
