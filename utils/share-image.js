// Draw the boarding pass at 1080px without capturing the page or loading remote images.
export async function createShareImage({
  from,
  to,
  fromCity,
  toCity,
  seat,
  departure,
  duration,
  events,
  icons,
  colors,
  fonts,
}) {
  await document.fonts.ready
  const width = 420
  const height = 240 + events.length * 22
  const canvas = document.createElement('canvas')
  const scale = 1080 / width
  canvas.width = 1080
  canvas.height = Math.round(height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable')
  context.scale(scale, scale)
  context.save()
  context.beginPath()
  context.roundRect(0, 0, width, height, 18)
  context.clip()
  context.fillStyle = colors.accent
  context.fillRect(0, 0, width, height)
  context.fillStyle = colors.footer
  context.fillRect(0, height - 60, width, 60)

  function text(value, x, y, size, maxWidth, { align = 'left', mono = false, weight = 500 } = {}) {
    context.textAlign = align
    context.textBaseline = 'top'
    context.fillStyle = '#fff'
    let fittedSize = size
    do {
      context.font = `${weight} ${fittedSize}px ${mono ? fonts.mono : fonts.body}`
      if (context.measureText(value).width <= maxWidth) break
      fittedSize -= 1
    } while (fittedSize > 12)
    context.fillText(value, x, y, maxWidth)
  }
  async function icon(svg, x, y, size, rotated = false) {
    if (!svg) return
    const source = svg.cloneNode(true)
    source.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    source.setAttribute('style', 'color: #fff')
    const image = new Image()
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(source))}`
    await image.decode()
    context.save()
    context.translate(x + size / 2, y + size / 2)
    if (rotated) context.rotate(Math.PI / 4)
    context.drawImage(image, -size / 2, -size / 2, size, size)
    context.restore()
  }

  text(from, 26, 26, 36, 150, { mono: true })
  text(to, 394, 26, 36, 150, { mono: true, align: 'right' })
  text(fromCity, 26, 72, 12, 155)
  text(toCity, 394, 72, 12, 155, { align: 'right' })
  await icon(icons.plane, 197, 46, 26, true)
  text(seat, 26, 114, 25, 320, { weight: 550 })
  await icon(icons.seat, 374, 118, 20)
  events.forEach((event, index) => text(event, 26, 153 + index * 22, 12, 368))

  context.strokeStyle = '#ffffff40'
  context.setLineDash([2, 2])
  context.beginPath()
  context.moveTo(0, height - 60)
  context.lineTo(width, height - 60)
  context.stroke()
  text(departure, 26, height - 36, 14, 235)
  text(duration, 394, height - 36, 14, 120, { align: 'right' })
  context.restore()
  context.globalCompositeOperation = 'destination-out'
  for (const x of [0, width]) {
    context.beginPath()
    context.arc(x, height - 60, 7, 0, Math.PI * 2)
    context.fill()
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))),
      'image/png',
    )
  })
}
