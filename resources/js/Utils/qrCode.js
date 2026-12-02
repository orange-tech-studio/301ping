import QRCode from "qrcode"

export const DEFAULT_LOGO = "/android-chrome-192x192.png"
export const DEFAULT_SCALE = 10
export const QUIET_ZONE_MODULES = 4
export const LOGO_SPACE_MODULES = 13
export const MIN_VERSION = 5

/**
 * Generates and downloads a high-resolution QR code PNG with the logo
 * seamlessly embedded directly into the matrix grid, matching the PHP output exactly.
 *
 * @param {string} text - The URL or text to encode in the QR code.
 * @param {string} filename - The filename for the downloaded image.
 * @param {string} [logoSrc=DEFAULT_LOGO] - Path to the logo image.
 * @returns {Promise<void>}
 */
export async function downloadQrCodeWithLogo(text, filename = "qrcode.png", logoSrc = DEFAULT_LOGO) {
    if (!text) {
        throw new Error("No URL provided for QR code generation.")
    }

    const canvas = document.createElement("canvas")
    await renderQrCodeToCanvas(canvas, text, logoSrc)

    // Trigger download
    const dataUrl = canvas.toDataURL("image/png")
    const downloadLink = document.createElement("a")
    downloadLink.href = dataUrl
    downloadLink.download = filename.endsWith(".png") ? filename : `${filename}.png`
    document.body.appendChild(downloadLink)
    downloadLink.click()
    document.body.removeChild(downloadLink)
}

/**
 * Draws the branded QR code (with embedded logo) onto the given canvas.
 * Shared by the download and the on-page preview so both look identical to PHP.
 */
export async function renderQrCodeToCanvas(canvas, text, logoSrc = DEFAULT_LOGO, canvasSize = null) {
    // Error Correction Level 'H' provides up to ~30% recovery capability
    let qr = QRCode.create(text, {
        errorCorrectionLevel: "H"
    })

    // Enforce minimum version 5 (37x37 matrix) so embedded logo occupies ~12.3% of matrix
    if (qr.version < MIN_VERSION) {
        try {
            qr = QRCode.create(text, {
                errorCorrectionLevel: "H",
                version: MIN_VERSION
            })
        } catch {
            // If text exceeds version 5 capacity, keep automatic higher version
        }
    }

    const matrixSize = qr.modules.size
    const marginModules = QUIET_ZONE_MODULES
    const totalModules = matrixSize + marginModules * 2
    const moduleSize = canvasSize ? canvasSize / totalModules : DEFAULT_SCALE
    const actualCanvasSize = canvasSize || totalModules * DEFAULT_SCALE

    canvas.width = actualCanvasSize
    canvas.height = actualCanvasSize

    const ctx = canvas.getContext("2d")
    if (!ctx) {
        throw new Error("Unable to obtain 2D canvas context.")
    }

    const offset = marginModules * moduleSize

    // Fill clean white background
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, actualCanvasSize, actualCanvasSize)

    // Calculate reserved center zone for the embedded logo in matrix units (13x13 modules)
    const logoModuleSpan = Math.min(matrixSize, LOGO_SPACE_MODULES)
    const logoStartModule = Math.floor((matrixSize - logoModuleSpan) / 2)
    const logoEndModule = logoStartModule + logoModuleSpan - 1

    const isLogoModule = (row, col) => {
        return (
            Boolean(logoSrc) &&
            row >= logoStartModule &&
            row <= logoEndModule &&
            col >= logoStartModule &&
            col <= logoEndModule
        )
    }

    // Draw all QR modules with sharp, standard contrast
    ctx.fillStyle = "#000000"
    for (let row = 0; row < matrixSize; row++) {
        for (let col = 0; col < matrixSize; col++) {
            if (isLogoModule(row, col)) {
                continue
            }

            if (qr.modules.get(row, col)) {
                const x = offset + col * moduleSize
                const y = offset + row * moduleSize
                ctx.fillRect(x, y, moduleSize, moduleSize)
            }
        }
    }

    // Draw Embedded Logo seamlessly in the center matrix clearing
    if (logoSrc) {
        try {
            const logoImage = await loadLogoImageWithFallback(
                logoSrc,
                "/android-chrome-192x192.png",
                "/android-chrome-512x512.png"
            )

            const logoAreaX = offset + logoStartModule * moduleSize
            const logoAreaY = offset + logoStartModule * moduleSize
            const logoAreaSize = logoModuleSpan * moduleSize

            // Clean background clearing
            ctx.fillStyle = "#ffffff"
            ctx.fillRect(logoAreaX, logoAreaY, logoAreaSize, logoAreaSize)

            // Draw logo matching PHP geometry
            ctx.drawImage(logoImage, logoAreaX, logoAreaY, logoAreaSize, logoAreaSize)
        } catch (e) {
            console.warn("Could not load logo for embedded QR code:", e)
        }
    }
}

async function loadLogoImageWithFallback(primarySrc, ...fallbackSrcs) {
    try {
        return await loadLogoImage(primarySrc)
    } catch (err) {
        for (const fallback of fallbackSrcs) {
            if (fallback && fallback !== primarySrc) {
                try {
                    return await loadLogoImage(fallback)
                } catch {
                    // Try next fallback
                }
            }
        }
        throw err
    }
}

function loadLogoImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => resolve(img)
        img.onerror = (err) => reject(err)
        img.src = src
    })
}
