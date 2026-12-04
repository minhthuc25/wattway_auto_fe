// an open eye, or a closed one with lashes, drawn in the surrounding text's colour
export default function EyeIcon({ open }) {
    return (
        <svg className="eye-icon" viewBox="0 0 24 24" aria-hidden="true">
            {open ? (
                <>
                    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                </>
            ) : (
                <path d="M3 10c2.4 3.3 5.4 5 9 5s6.6-1.7 9-5M5.6 13.2 4 15.4M9.4 14.8l-.6 2.6M14.6 14.8l.6 2.6M18.4 13.2l1.6 2.2" />
            )}
        </svg>
    )
}
