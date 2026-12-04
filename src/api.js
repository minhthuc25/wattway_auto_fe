import { sanitizeApiPath, sanitizePayload } from './input.js'

export class ApiError extends Error {
    constructor(status, message, body) {
        super(message)
        this.status = status
        this.body = body
    }
}

export function getToken() {
    return localStorage.getItem('token')
}

export function setToken(token) {
    if (token) {
        localStorage.setItem('token', token)
    } else {
        localStorage.removeItem('token')
    }
}

export async function api(method, path, body) {
    const safePath = sanitizeApiPath(path)
    const safeBody = body === undefined ? undefined : sanitizePayload(body)
    const headers = {}
    if (safeBody !== undefined) {
        headers['Content-Type'] = 'application/json'
    }

    const token = getToken()
    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

    const options = { method, headers }
    if (safeBody !== undefined) {
        options.body = JSON.stringify(safeBody)
    }

    const res = await fetch (safePath, options)

    let json = null
    if (res.status !== 204) {
        json = await res.json().catch(() => null)
    }

    if (res.status === 401 && token && safePath !== '/api/sessions') {
        setToken(null)
        window.dispatchEvent(new Event('session-expired'))
    }

    if (!res.ok) {
        let message = `Request failed (${res.status})`
        if (json && json.error) {
            message = json.error
        }
        throw new ApiError(res.status, message, json)
    }
    if (method !== 'GET' && (path.startsWith('/api/cart') || path === '/api/orders')) {
        window.dispatchEvent(new Event('cart-changed')) // the header's cart count reloads
    }
    return json
}