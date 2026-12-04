// only real tags such as <script> or </b>, so text like "under < 300 km" is kept
const HTML_TAGS = /<\/?[a-z][^<>]*>/gi
// script links, and data: only when it starts a data URL such as data:text/html
const SCRIPT_PROTOCOL = /\b(?:javascript|vbscript)\s*:|\bdata\s*:(?=\s*[a-z]+\/)/gi

// sent as numbers, or as digit strings like a card number
const NUMBER_FIELDS = new Set([
    'vehicleId', 'quantity', 'rating', 'year', 'commuteKm', 'budget',
    'number', 'cvv', 'price', 'downPayment', 'rate', 'months',
    'kmPerYear', 'gasCarLPer100Km', 'gasPricePerL', 'electricityPricePerKwh',
])
// sent exactly as typed, apart from control characters
const VERBATIM_FIELDS = new Set(['password'])

function removeControlCharacters(value) {
    return Array.from(value, (character) => {
        const code = character.charCodeAt(0)
        const allowed = code === 9 || code === 10 || code === 13 || code > 31
        return allowed && code !== 127 ? character : ''
    }).join('')
}

function sanitizeText(value, maxLength = 10000) {
    return removeControlCharacters(value.normalize('NFKC'))
        .replace(HTML_TAGS, '')
        .replace(SCRIPT_PROTOCOL, '')
        .trim()
        .slice(0, maxLength)
}

// keeps digits and a decimal point in strings, and leaves real numbers alone
function sanitizeNumber(value) {
    if (typeof value === 'string') {
        return value.replace(/[^0-9.]/g, '').slice(0, 64)
    }
    return value
}

export function sanitizePayload(value) {
    if (typeof value === 'string') {
        return sanitizeText(value)
    }
    if (Array.isArray(value)) {
        return value.map(sanitizePayload)
    }
    if (typeof value !== 'object' || value === null) {
        return value
    }

    const result = {}
    for (const [key, fieldValue] of Object.entries(value)) {
        if (VERBATIM_FIELDS.has(key) && typeof fieldValue === 'string') {
            result[key] = removeControlCharacters(fieldValue).slice(0, 1024)
        } else if (NUMBER_FIELDS.has(key)) {
            result[key] = sanitizeNumber(fieldValue)
        } else {
            result[key] = sanitizePayload(fieldValue)
        }
    }
    return result
}

export function sanitizeApiPath(path) {
    if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
        throw new TypeError('Invalid API path')
    }

    const cleanPath = removeControlCharacters(path)
    SCRIPT_PROTOCOL.lastIndex = 0
    if (/[<>"'`]/.test(cleanPath) || SCRIPT_PROTOCOL.test(cleanPath)) {
        throw new TypeError('API path contains unsafe characters')
    }
    return cleanPath
}
