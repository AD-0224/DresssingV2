// Pure-Node PNG Codec & Icon Processing Utilities
// -----------------------------------------------
// Zero external native deps: uses node:zlib only.

import { deflateSync, inflateSync } from 'node:zlib'

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const CRC_TABLE = (() => {
	const table = new Uint32Array(256)
	for (let n = 0; n < 256; n++) {
		let c = n
		for (let k = 0; k < 8; k++) {
			c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
		}
		table[n] = c >>> 0
	}
	return table
})()

function crc32(buf) {
	let c = 0xffffffff
	for (let i = 0; i < buf.length; i++) {
		c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
	}
	return (c ^ 0xffffffff) >>> 0
}

function paethPredictor(a, b, c) {
	const p = a + b - c
	const pa = Math.abs(p - a)
	const pb = Math.abs(p - b)
	const pc = Math.abs(p - c)
	if (pa <= pb && pa <= pc) return a
	if (pb <= pc) return b
	return c
}

function bytesPerPixelForColorType(colorType) {
	switch (colorType) {
		case 0:
			return 1 // Grayscale
		case 2:
			return 3 // RGB
		case 3:
			return 1 // Indexed palette
		case 4:
			return 2 // Grayscale + Alpha
		case 6:
			return 4 // RGBA
		default:
			throw new Error(`Unsupported PNG colorType: ${colorType}`)
	}
}

export function decodePng(input) {
	const buf = Buffer.isBuffer(input) ? input : Buffer.from(input)
	if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) {
		throw new Error('Invalid PNG signature')
	}

	let offset = 8
	let width = 0
	let height = 0
	let bitDepth = 0
	let colorType = 0
	let interlace = 0
	let palette = null
	let trns = null
	const idatChunks = []

	while (offset + 8 <= buf.length) {
		const len = buf.readUInt32BE(offset)
		const type = buf.subarray(offset + 4, offset + 8).toString('ascii')
		const dataStart = offset + 8
		const dataEnd = dataStart + len
		if (dataEnd + 4 > buf.length) break
		const data = buf.subarray(dataStart, dataEnd)

		if (type === 'IHDR') {
			width = data.readUInt32BE(0)
			height = data.readUInt32BE(4)
			bitDepth = data[8]
			colorType = data[9]
			interlace = data[12]
		} else if (type === 'PLTE') {
			palette = data
		} else if (type === 'tRNS') {
			trns = data
		} else if (type === 'IDAT') {
			idatChunks.push(data)
		} else if (type === 'IEND') {
			break
		}
		offset = dataEnd + 4
	}

	if (!width || !height || idatChunks.length === 0) {
		throw new Error('Malformed PNG: missing IHDR or IDAT')
	}
	if (bitDepth !== 8) {
		throw new Error(`Unsupported PNG bitDepth ${bitDepth} (expected 8)`)
	}
	if (interlace !== 0) {
		throw new Error('Interlaced Adam7 PNGs are not supported')
	}

	const raw = inflateSync(Buffer.concat(idatChunks))
	const bpp = bytesPerPixelForColorType(colorType)
	const stride = width * bpp
	const unfiltered = new Uint8Array(height * stride)

	for (let y = 0; y < height; y++) {
		const rowIn = y * (stride + 1)
		const filter = raw[rowIn]
		const rowOut = y * stride
		const prevRowOut = (y - 1) * stride

		for (let x = 0; x < stride; x++) {
			const xVal = raw[rowIn + 1 + x]
			const a = x >= bpp ? unfiltered[rowOut + x - bpp] : 0
			const b = y > 0 ? unfiltered[prevRowOut + x] : 0
			const c = y > 0 && x >= bpp ? unfiltered[prevRowOut + x - bpp] : 0
			let val = xVal
			if (filter === 1) val = (xVal + a) & 0xff
			else if (filter === 2) val = (xVal + b) & 0xff
			else if (filter === 3) val = (xVal + ((a + b) >> 1)) & 0xff
			else if (filter === 4) val = (xVal + paethPredictor(a, b, c)) & 0xff
			else if (filter !== 0) throw new Error(`Unsupported PNG filter: ${filter}`)
			unfiltered[rowOut + x] = val
		}
	}

	const rgba = new Uint8Array(width * height * 4)
	if (colorType === 6) {
		rgba.set(unfiltered)
	} else if (colorType === 2) {
		for (let i = 0, p = 0; i < width * height; i++, p += 3) {
			const o = i * 4
			rgba[o] = unfiltered[p]
			rgba[o + 1] = unfiltered[p + 1]
			rgba[o + 2] = unfiltered[p + 2]
			rgba[o + 3] = 255
		}
	} else if (colorType === 4) {
		for (let i = 0, p = 0; i < width * height; i++, p += 2) {
			const o = i * 4
			const g = unfiltered[p]
			rgba[o] = g
			rgba[o + 1] = g
			rgba[o + 2] = g
			rgba[o + 3] = unfiltered[p + 1]
		}
	} else if (colorType === 0) {
		for (let i = 0; i < width * height; i++) {
			const o = i * 4
			const g = unfiltered[i]
			rgba[o] = g
			rgba[o + 1] = g
			rgba[o + 2] = g
			rgba[o + 3] = 255
		}
	} else if (colorType === 3) {
		if (!palette) throw new Error('Indexed PNG missing PLTE chunk')
		for (let i = 0; i < width * height; i++) {
			const idx = unfiltered[i]
			const p = idx * 3
			const o = i * 4
			rgba[o] = palette[p] ?? 0
			rgba[o + 1] = palette[p + 1] ?? 0
			rgba[o + 2] = palette[p + 2] ?? 0
			rgba[o + 3] = trns && idx < trns.length ? trns[idx] : 255
		}
	}

	return { width, height, rgba }
}

function makeChunk(type, data) {
	const typeBuf = Buffer.from(type, 'ascii')
	const lenBuf = Buffer.allocUnsafe(4)
	lenBuf.writeUInt32BE(data.length, 0)
	const crcInput = Buffer.concat([typeBuf, data])
	const crcBuf = Buffer.allocUnsafe(4)
	crcBuf.writeUInt32BE(crc32(crcInput), 0)
	return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

export function encodePng(width, height, rgba) {
	if (rgba.length !== width * height * 4) {
		throw new Error(`Expected ${width * height * 4} RGBA bytes, got ${rgba.length}`)
	}
	const ihdr = Buffer.allocUnsafe(13)
	ihdr.writeUInt32BE(width, 0)
	ihdr.writeUInt32BE(height, 4)
	ihdr[8] = 8 // bitDepth
	ihdr[9] = 6 // colorType RGBA
	ihdr[10] = 0
	ihdr[11] = 0
	ihdr[12] = 0

	const stride = width * 4
	const raw = Buffer.allocUnsafe(height * (stride + 1))
	for (let y = 0; y < height; y++) {
		const outRow = y * (stride + 1)
		raw[outRow] = 0 // Filter 0 (None)
		const inStart = y * stride
		raw.set(rgba.subarray(inStart, inStart + stride), outRow + 1)
	}

	const idatData = deflateSync(raw, { level: 9 })
	return new Uint8Array(
		Buffer.concat([
			PNG_SIG,
			makeChunk('IHDR', ihdr),
			makeChunk('IDAT', idatData),
			makeChunk('IEND', Buffer.alloc(0))
		])
	)
}

export function stripSolidBackgroundIfOpaque(rgba, width, height, tolerance = 28) {
	const out = new Uint8Array(rgba)
	const corners = [
		0,
		(width - 1) * 4,
		(height - 1) * width * 4,
		((height - 1) * width + (width - 1)) * 4
	]
	// If any corner is already semi/fully transparent, assume model returned genuine alpha
	for (const c of corners) {
		if (out[c + 3] < 245) return out
	}

	let rSum = 0
	let gSum = 0
	let bSum = 0
	for (const c of corners) {
		rSum += out[c]
		gSum += out[c + 1]
		bSum += out[c + 2]
	}
	const bgR = rSum / 4
	const bgG = gSum / 4
	const bgB = bSum / 4

	for (const c of corners) {
		const d = Math.hypot(out[c] - bgR, out[c + 1] - bgG, out[c + 2] - bgB)
		if (d > tolerance) return out
	}

	// Flood-fill connected edge pixels within tolerance
	const visited = new Uint8Array(width * height)
	const queue = new Int32Array(width * height)
	let head = 0
	let tail = 0
	const pushIfBg = (x, y) => {
		const idx = y * width + x
		if (visited[idx]) return
		const o = idx * 4
		const dist = Math.hypot(out[o] - bgR, out[o + 1] - bgG, out[o + 2] - bgB)
		if (dist <= tolerance) {
			visited[idx] = 1
			queue[tail++] = idx
		}
	}

	for (let x = 0; x < width; x++) {
		pushIfBg(x, 0)
		pushIfBg(x, height - 1)
	}
	for (let y = 0; y < height; y++) {
		pushIfBg(0, y)
		pushIfBg(width - 1, y)
	}

	while (head < tail) {
		const idx = queue[head++]
		out[idx * 4 + 3] = 0
		const x = idx % width
		const y = (idx - x) / width
		if (x > 0) pushIfBg(x - 1, y)
		if (x + 1 < width) pushIfBg(x + 1, y)
		if (y > 0) pushIfBg(x, y - 1)
		if (y + 1 < height) pushIfBg(x, y + 1)
	}

	return out
}

export function trimAndSquareRgba(rgba, width, height, padRatio = 0.1, alphaThreshold = 8) {
	let minX = width
	let minY = height
	let maxX = -1
	let maxY = -1

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const a = rgba[(y * width + x) * 4 + 3]
			if (a > alphaThreshold) {
				if (x < minX) minX = x
				if (x > maxX) maxX = x
				if (y < minY) minY = y
				if (y > maxY) maxY = y
			}
		}
	}

	if (maxX < minX || maxY < minY) {
		return { width, height, rgba: new Uint8Array(rgba) }
	}

	const cropW = maxX - minX + 1
	const cropH = maxY - minY + 1
	const maxDim = Math.max(cropW, cropH)
	const padPx = Math.round(maxDim * padRatio)
	const outSize = maxDim + padPx * 2
	const out = new Uint8Array(outSize * outSize * 4)

	const dstOffX = Math.floor((outSize - cropW) * 0.5)
	const dstOffY = Math.floor((outSize - cropH) * 0.5)

	for (let y = 0; y < cropH; y++) {
		const srcRow = ((minY + y) * width + minX) * 4
		const dstRow = ((dstOffY + y) * outSize + dstOffX) * 4
		out.set(rgba.subarray(srcRow, srcRow + cropW * 4), dstRow)
	}

	return { width: outSize, height: outSize, rgba: out }
}

export function resizeRgbaArea(rgba, srcW, srcH, dstW, dstH) {
	if (srcW === dstW && srcH === dstH) return new Uint8Array(rgba)
	const out = new Uint8Array(dstW * dstH * 4)
	const scaleX = srcW / dstW
	const scaleY = srcH / dstH

	for (let dy = 0; dy < dstH; dy++) {
		const sy0 = dy * scaleY
		const sy1 = (dy + 1) * scaleY
		const iy0 = Math.max(0, Math.floor(sy0))
		const iy1 = Math.min(srcH, Math.ceil(sy1))

		for (let dx = 0; dx < dstW; dx++) {
			const sx0 = dx * scaleX
			const sx1 = (dx + 1) * scaleX
			const ix0 = Math.max(0, Math.floor(sx0))
			const ix1 = Math.min(srcW, Math.ceil(sx1))

			let totalArea = 0
			let premulR = 0
			let premulG = 0
			let premulB = 0
			let alphaSum = 0

			for (let sy = iy0; sy < iy1; sy++) {
				const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0)
				if (wy <= 0) continue
				for (let sx = ix0; sx < ix1; sx++) {
					const wx = Math.min(sx + 1, sx1) - Math.max(sx, sx0)
					if (wx <= 0) continue
					const w = wx * wy
					const o = (sy * srcW + sx) * 4
					const a = rgba[o + 3] / 255
					totalArea += w
					premulR += rgba[o] * a * w
					premulG += rgba[o + 1] * a * w
					premulB += rgba[o + 2] * a * w
					alphaSum += rgba[o + 3] * w
				}
			}

			const dstOff = (dy * dstW + dx) * 4
			if (totalArea <= 0 || alphaSum <= 0) {
				out[dstOff] = 0
				out[dstOff + 1] = 0
				out[dstOff + 2] = 0
				out[dstOff + 3] = 0
				continue
			}

			const avgA = alphaSum / totalArea
			const normA = avgA / 255
			out[dstOff] = Math.min(255, Math.round(premulR / totalArea / normA))
			out[dstOff + 1] = Math.min(255, Math.round(premulG / totalArea / normA))
			out[dstOff + 2] = Math.min(255, Math.round(premulB / totalArea / normA))
			out[dstOff + 3] = Math.min(255, Math.round(avgA))
		}
	}

	return out
}

export function sliceGridRgba(rgba, width, height, cols, rows, insetPx = 4) {
	const cellW = Math.floor(width / cols)
	const cellH = Math.floor(height / rows)
	const cells = []

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const x0 = col * cellW + insetPx
			const y0 = row * cellH + insetPx
			const cw = Math.max(1, cellW - insetPx * 2)
			const ch = Math.max(1, cellH - insetPx * 2)
			const cellRgba = new Uint8Array(cw * ch * 4)

			for (let y = 0; y < ch; y++) {
				const srcOff = ((y0 + y) * width + x0) * 4
				const dstOff = y * cw * 4
				cellRgba.set(rgba.subarray(srcOff, srcOff + cw * 4), dstOff)
			}

			cells.push({ col, row, width: cw, height: ch, rgba: cellRgba })
		}
	}

	return cells
}
