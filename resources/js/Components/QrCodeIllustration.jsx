const QR_SIZE = 25
const FINDER_POSITIONS = [
    [0, 0],
    [18, 0],
    [0, 18]
]

const modules = []

for (let row = 0; row < QR_SIZE; row++) {
    for (let column = 0; column < QR_SIZE; column++) {
        const inFinder =
            (row < 7 && column < 7) || (row < 7 && column >= QR_SIZE - 7) || (row >= QR_SIZE - 7 && column < 7)
        const inLogoSpace = row >= 9 && row <= 15 && column >= 9 && column <= 15
        const isDark = (row * 7 + column * 11 + row * column) % 5 < 2

        if (!inFinder && !inLogoSpace && isDark) {
            modules.push(
                <rect key={`${row}-${column}`} x={column + 2} y={row + 2} width="0.82" height="0.82" rx="0.2" />
            )
        }
    }
}

export default function QrCodeIllustration({ ariaLabel, logoMarkFill = "white" }) {
    return (
        <svg viewBox="0 0 29 29" className="h-full w-full" role="img" aria-label={ariaLabel}>
            <g fill="currentColor">{modules}</g>
            {FINDER_POSITIONS.map(([x, y]) => (
                <g key={`${x}-${y}`} transform={`translate(${x + 2} ${y + 2})`}>
                    <rect width="7" height="7" rx="1.4" fill="currentColor" />
                    <rect x="1" y="1" width="5" height="5" rx="1" fill="white" />
                    <rect x="2" y="2" width="3" height="3" rx="0.7" fill="currentColor" />
                </g>
            ))}
            <rect x="10.2" y="10.2" width="6.6" height="6.6" rx="1.6" fill="white" />
            <rect x="11" y="11" width="5" height="5" rx="1.3" fill="#e66054" />
            <path
                d="M12.2 14.6v-2.4h.65l.9 1.13.9-1.13h.65v2.4h-.7v-1.35l-.85 1.02-.85-1.02v1.35h-.7Z"
                fill={logoMarkFill}
            />
        </svg>
    )
}
