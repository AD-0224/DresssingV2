#!/usr/bin/env node
// Dressing Numerique Icon Forge (Nano Banana 3 + OpenRouter)
// ----------------------------------------------------------
// Generates clean modern flat-vector fashion UI icons & squircle tiles
// in the neutral Beige / Taupe / Terracotta palette with transparent alpha.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import axios from 'axios'
import {
	decodePng,
	encodePng,
	resizeRgbaArea,
	sliceGridRgba,
	stripSolidBackgroundIfOpaque,
	trimAndSquareRgba
} from './png-utils.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REFS_DIR = path.resolve(__dirname, '..', 'references')
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..')

const MODEL_ID = 'google/gemini-nano-banana-3'
const EST_COST_BY_SIZE = {
	'0.5K': 0.0168,
	'1K': 0.0336,
	'2K': 0.0672
}

function printHelp() {
	console.log(`
Dressing Numerique Icon Forge (Nano Banana 3 via OpenRouter)

Single icon:
  node .agent/skills/icon-forge/scripts/generate-icons.mjs \\
    --name dressing --subject "minimalist tailored coat hanger silhouette"

Batch sprite sheet (3x3 or 2x2):
  node .agent/skills/icon-forge/scripts/generate-icons.mjs \\
    --grid 3x3 --items "accueil:boutique arch|dressing:coat hanger|meteo:sun and cloud|..."

Options:
  --name <slug>            Output filename slug (single mode)
  --subject <text>         Visual description of the icon subject
  --grid <CxR>             Sprite sheet dimensions, e.g. 3x3 or 2x2
  --items <spec>           Pipe-separated "slug:subject|slug:subject" entries
  --manifest <path>        JSON array of { name, subject } items for batch mode
  --theme <mode>           universal (default) | dark | light
  --variant <kind>         glyph (default, transparent cutout) | tile (rounded squircle)
  --size <tier>            0.5K | 1K | 2K (auto: 0.5K single, 1K 2x2, 2K 3x3)
  --export-sizes <list>    Comma-separated square px sizes (default: 64,32)
  --out <dir>              Output directory (default: public/icons/generated)
  --effort <level>         none | minimal (default) | high
  --seed <int>             Optional deterministic seed
  --keep-raw               Also save uncropped raw PNG under <out>/raw/
  --use-refs               Attach custom reference images from references/ (off by default)
  --dry-run                Print prompt, refs, and cost without calling OpenRouter
  -h, --help               Show this help
`)
}

function parseArgs(argv) {
	const args = {
		theme: 'universal',
		variant: 'glyph',
		exportSizes: [64, 32],
		out: 'public/icons/generated',
		effort: 'minimal',
		keepRaw: false,
		useRefs: false,
		dryRun: false
	}

	for (let i = 0; i < argv.length; i++) {
		const flag = argv[i]
		const next = () => argv[++i]
		if (flag === '-h' || flag === '--help') {
			printHelp()
			process.exit(0)
		} else if (flag === '--name') args.name = next()
		else if (flag === '--subject') args.subject = next()
		else if (flag === '--grid') args.grid = next()
		else if (flag === '--items') args.items = next()
		else if (flag === '--manifest') args.manifest = next()
		else if (flag === '--theme') args.theme = next()
		else if (flag === '--variant') args.variant = next()
		else if (flag === '--size') args.size = next()
		else if (flag === '--export-sizes') {
			args.exportSizes = next()
				.split(',')
				.map((s) => Math.max(8, Math.min(1024, Number.parseInt(s.trim(), 10))))
				.filter((n) => Number.isFinite(n))
		} else if (flag === '--out') args.out = next()
		else if (flag === '--effort') args.effort = next()
		else if (flag === '--seed') args.seed = Number.parseInt(next(), 10)
		else if (flag === '--keep-raw') args.keepRaw = true
		else if (flag === '--use-refs') args.useRefs = true
		else if (flag === '--no-refs') args.useRefs = false
		else if (flag === '--dry-run') args.dryRun = true
		else throw new Error(`Unknown flag: ${flag}`)
	}
	return args
}

function resolveOpenRouterKey() {
	const fromEnv = (
		process.env.VITE_OPENROUTER_API_KEY ||
		process.env.OPENROUTER_API_KEY ||
		process.env.PUBLIC_OPENROUTER_API_KEY ||
		''
	).trim()
	if (fromEnv) return fromEnv

	const envFiles = [path.join(REPO_ROOT, '.env'), path.join(REPO_ROOT, '.env.local')]
	for (const envPath of envFiles) {
		if (!fs.existsSync(envPath)) continue
		const raw = fs.readFileSync(envPath, 'utf8')
		for (const line of raw.split(/\r?\n/)) {
			const m = /^\s*(?:VITE_|PUBLIC_)?OPENROUTER_API_KEY\s*=\s*["']?([^"'\s#]+)["']?/.exec(line)
			if (m?.[1]) return m[1].trim()
		}
	}
	return ''
}

function selectReferences() {
	if (!fs.existsSync(REFS_DIR)) return []
	return fs
		.readdirSync(REFS_DIR)
		.filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
		.map((f) => path.join(REFS_DIR, f))
}

function fileToDataUrl(filePath) {
	const ext = path.extname(filePath).toLowerCase()
	const mime = ext === '.png' ? 'image/png' : 'image/jpeg'
	const b64 = fs.readFileSync(filePath).toString('base64')
	return `data:${mime};base64,${b64}`
}

function buildStyleHeader(theme, variant) {
	const palette =
		theme === 'light'
			? 'matte Atelier Ink (#251E18) primary shapes, Warm Umber (#594D43) secondary shapes, Warm Parchment (#E9E2D7) subtle fill, and one restrained Burnished Copper (#C4681E) couture accent'
			: theme === 'dark'
				? 'matte Warm Cream (#F0E7DE) primary shapes, Muted Taupe (#A8988A) secondary shapes, Espresso Clay (#524034) fill, and one restrained Copper Highlight (#E58E45) couture accent'
				: 'matte Burnished Copper (#C4681E) focal accent paired with Warm Stone (#A8988A) and Parchment (#E9E2D7) layered geometric planes with crisp Atelier Umber (#4A3D34) structural contours so it reads with high contrast on both Atelier Papier Écru (#F8F4ED) light mode and Darkroom Espresso (#201815) dark mode'

	const containerRule =
		variant === 'tile'
			? theme === 'dark'
				? 'Place each icon centered inside a flat matte Darkroom Espresso (#261D18) sharp-editorial rounded square tile (6px radius) with a crisp 1.5px border (#524034), keeping the exterior outside the tile 100% transparent.'
				: 'Place each icon centered inside a flat matte Atelier Écru (#F8F4ED) sharp-editorial rounded square tile (6px radius) with a crisp 1.5px border (#D4CABD), keeping the exterior outside the tile 100% transparent.'
			: 'Render ONLY the isolated flat vector icon on a pure transparent background with zero card, zero frame, zero drop shadow, and zero text labels.'

	return [
		'Create a bespoke, modern flat-vector editorial fashion UI icon:',
		'- Visual style: minimalist, sharp-architectural luxury-editorial flat vector design inspired by contemporary Parisian fashion ateliers and tailoring drafting plates; crisp solid matte color planes, clean geometric curves, subtle signature cut-out/overlap detail. Strictly NO 3D, NO glassmorphism, NO glossy reflections, NO gradients, NO drop shadows, NO noisy textures.',
		`- Color palette (Atelier Papier Écru & Burnished Copper): ${palette}. Strictly NO purple, NO violet, NO cold blue, NO neon colors.`,
		'- Geometry: orthographic front-facing 2D silhouette engineered to remain ultra-legible at 20px-28px UI display scale; bold clean proportions, crisp negative space, zero tiny clutter.',
		`- Container: ${containerRule}`
	].join('\n')
}

function buildSinglePrompt(subject, theme, variant) {
	return [
		buildStyleHeader(theme, variant),
		'',
		`Create ONE centered icon depicting: ${subject}.`,
		'Leave a balanced ~10% transparent margin around the icon silhouette so edges are never clipped.'
	].join('\n')
}

function buildGridPrompt(cols, rows, items, theme, variant) {
	const list = items
		.map((it, idx) => {
			const r = Math.floor(idx / cols) + 1
			const c = (idx % cols) + 1
			return `  Row ${r}, Col ${c} (${it.name}): ${it.subject}`
		})
		.join('\n')

	return [
		buildStyleHeader(theme, variant),
		'',
		`Create a clean, perfectly aligned ${cols}x${rows} icon sprite sheet grid on a uniform transparent background.`,
		'Do NOT draw gridlines, divider lines, labels, or numbers. Every icon must sit centered inside its equal-sized grid cell with generous transparent padding around each cell.',
		'Grid cells (left-to-right, top-to-bottom):',
		list
	].join('\n')
}

function parseDataUrlBytes(dataUrl) {
	const m = /^data:([^;,]+);base64,(.+)$/i.exec(dataUrl)
	if (!m) throw new Error('Expected base64 data URL image from OpenRouter')
	return Buffer.from(m[2], 'base64')
}

function exportIconBuffers(rgba, w, h, slug, outDir, exportSizes) {
	const primarySize = exportSizes[0]
	const trimmed = trimAndSquareRgba(rgba, w, h, 0.1)
	const written = []

	for (const px of exportSizes) {
		const resized = resizeRgbaArea(trimmed.rgba, trimmed.width, trimmed.height, px, px)
		const pngBytes = encodePng(px, px, resized)
		const fileName = px === primarySize ? `${slug}.png` : `${slug}@${px}.png`
		const outPath = path.join(outDir, fileName)
		fs.writeFileSync(outPath, pngBytes)
		written.push({ size: px, path: path.relative(REPO_ROOT, outPath).replace(/\\/g, '/') })
	}

	return written
}

async function main() {
	const args = parseArgs(process.argv.slice(2))

	let cols = 1
	let rows = 1
	let items = []

	if (args.grid) {
		const m = /^(\d+)x(\d+)$/i.exec(args.grid.trim())
		if (!m) throw new Error(`Invalid --grid "${args.grid}" (expected e.g. 3x3 or 2x2)`)
		cols = Number.parseInt(m[1], 10)
		rows = Number.parseInt(m[2], 10)

		if (args.manifest) {
			items = JSON.parse(fs.readFileSync(args.manifest, 'utf8'))
		} else if (args.items) {
			items = args.items
				.split('|')
				.map((entry) => entry.trim())
				.filter(Boolean)
				.map((entry) => {
					const idx = entry.indexOf(':')
					if (idx < 1) throw new Error(`Invalid item "${entry}" (expected slug:subject)`)
					return { name: entry.slice(0, idx).trim(), subject: entry.slice(idx + 1).trim() }
				})
		} else {
			throw new Error('Grid mode requires --items or --manifest')
		}
		if (items.length === 0 || items.length > cols * rows) {
			throw new Error(
				`Expected 1..${cols * rows} items for ${cols}x${rows} grid, got ${items.length}`
			)
		}
	} else {
		if (!args.name || !args.subject) {
			printHelp()
			throw new Error('Single mode requires --name <slug> and --subject "<description>"')
		}
		items = [{ name: args.name.trim(), subject: args.subject.trim() }]
	}

	const imageSize = args.size || (cols * rows <= 4 ? '1K' : '2K')
	const refs = args.useRefs ? selectReferences() : []
	const prompt =
		cols === 1 && rows === 1
			? buildSinglePrompt(items[0].subject, args.theme, args.variant)
			: buildGridPrompt(cols, rows, items, args.theme, args.variant)

	const outDir = path.resolve(REPO_ROOT, args.out)
	const estUsd = EST_COST_BY_SIZE[imageSize] ?? 0.0336

	if (args.dryRun) {
		console.log(
			JSON.stringify(
				{
					dryRun: true,
					model: MODEL_ID,
					imageConfig: { aspect_ratio: '1:1', image_size: imageSize, background: 'transparent' },
					reasoning: { effort: args.effort },
					theme: args.theme,
					variant: args.variant,
					grid: `${cols}x${rows}`,
					estimatedCostUsd: estUsd,
					costPerIconUsd: Number((estUsd / items.length).toFixed(4)),
					references: refs.map((r) => path.relative(REPO_ROOT, r).replace(/\\/g, '/')),
					outDir: path.relative(REPO_ROOT, outDir).replace(/\\/g, '/'),
					exportSizes: args.exportSizes,
					items,
					prompt
				},
				null,
				2
			)
		)
		return
	}

	const apiKey = resolveOpenRouterKey()
	if (!apiKey) {
		throw new Error(
			'Missing VITE_OPENROUTER_API_KEY (or OPENROUTER_API_KEY) in environment, .env, or .env.local'
		)
	}

	const contentParts = refs.map((r) => ({
		type: 'image_url',
		image_url: { url: fileToDataUrl(r) }
	}))
	contentParts.push({ type: 'text', text: prompt })

	console.log(
		`[icon-forge] Generating ${items.length} icon(s) via ${MODEL_ID} (${imageSize}, ~$${estUsd.toFixed(4)})...`
	)

	const body = {
		model: MODEL_ID,
		modalities: ['image', 'text'],
		messages: [{ role: 'user', content: contentParts }],
		image_config: {
			aspect_ratio: '1:1',
			image_size: imageSize,
			background: 'transparent'
		},
		reasoning: { effort: args.effort }
	}
	if (Number.isFinite(args.seed)) body.seed = args.seed

	const res = await axios.post('https://openrouter.ai/api/v1/chat/completions', body, {
		headers: {
			Authorization: `Bearer ${apiKey}`,
			'Content-Type': 'application/json',
			'HTTP-Referer': 'https://dressing-numerique.local',
			'X-Title': 'Dressing Numerique Icon Forge'
		},
		timeout: 180000
	})

	const msg = res.data?.choices?.[0]?.message ?? {}
	const rawImages = msg.images ?? []
	const dataUrl = rawImages[0]?.image_url?.url ?? rawImages[0]?.url
	if (!dataUrl) {
		throw new Error('OpenRouter returned no image output')
	}

	const rawPng = parseDataUrlBytes(dataUrl)
	fs.mkdirSync(outDir, { recursive: true })
	if (args.keepRaw) {
		const rawDir = path.join(outDir, 'raw')
		fs.mkdirSync(rawDir, { recursive: true })
		const rawName = cols === 1 ? `${items[0].name}-raw.png` : `sheet-${cols}x${rows}-raw.png`
		fs.writeFileSync(path.join(rawDir, rawName), rawPng)
	}

	const decoded = decodePng(rawPng)
	const cleanRgba = stripSolidBackgroundIfOpaque(decoded.rgba, decoded.width, decoded.height)

	const manifestPath = path.join(outDir, 'icons-manifest.json')
	const manifest = fs.existsSync(manifestPath)
		? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
		: { model: MODEL_ID, icons: {} }

	if (cols === 1 && rows === 1) {
		const files = exportIconBuffers(
			cleanRgba,
			decoded.width,
			decoded.height,
			items[0].name,
			outDir,
			args.exportSizes
		)
		manifest.icons[items[0].name] = {
			subject: items[0].subject,
			theme: args.theme,
			variant: args.variant,
			files
		}
	} else {
		const cells = sliceGridRgba(cleanRgba, decoded.width, decoded.height, cols, rows, 4)
		for (let i = 0; i < items.length; i++) {
			const cell = cells[i]
			const item = items[i]
			const files = exportIconBuffers(
				cell.rgba,
				cell.width,
				cell.height,
				item.name,
				outDir,
				args.exportSizes
			)
			manifest.icons[item.name] = {
				subject: item.subject,
				theme: args.theme,
				variant: args.variant,
				files
			}
		}
	}

	manifest.updatedAt = new Date().toISOString()
	fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))

	const usage = res.data?.usage ?? {}
	console.log(
		`[icon-forge] Wrote ${items.length} icon(s) to ${path.relative(REPO_ROOT, outDir)} (cost: ${
			typeof usage.cost === 'number' ? `$${usage.cost.toFixed(4)}` : `~$${estUsd.toFixed(4)}`
		})`
	)
}

main().catch((err) => {
	const msg = axios.isAxiosError(err)
		? `HTTP ${err.response?.status ?? 'ERR'}: ${JSON.stringify(err.response?.data ?? err.message)}`
		: err instanceof Error
			? err.message
			: String(err)
	console.error(`[icon-forge] Error: ${msg}`)
	process.exit(1)
})
