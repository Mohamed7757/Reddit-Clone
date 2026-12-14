export function UpArrow({ filled }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M12 3 3 13h5.5v7.5h7V13H21L12 3Z"
                fill={filled ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function DownArrow({ filled }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M12 21 3 11h5.5V3.5h7V11H21L12 21Z"
                fill={filled ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
        </svg>
    );
}