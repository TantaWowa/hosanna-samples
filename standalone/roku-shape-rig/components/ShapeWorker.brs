sub init()
  m.top.functionName = "run"
end sub

sub run()
  workerId = m.top.request.workerId
  workerCount = m.top.request.workerCount
  requests = ParseJson(ReadAsciiFile("pkg:/assets/shape-requests.json"))
  fs = CreateObject("roFileSystem")
  fs.CreateDirectory("tmp:/shape-benchmark")
  totalTimer = CreateObject("roTimespan")
  totalTimer.Mark()
  patchTotalMs = 0
  maskTotalMs = 0
  patchCount = 0
  maskCount = 0
  requestIndex = 0

  for each styleName in requests
    request = requests[styleName]
    if requestIndex mod workerCount = workerId
      fileTimer = CreateObject("roTimespan")
      fileTimer.Mark()
      drawShapePatch(request)
      patchMs = fileTimer.TotalMilliseconds()
      patchTotalMs += patchMs
      patchCount++
      print "[ShapeLab:FILES:P5] worker="; workerId; " patch "; styleName; " = "; patchMs; "ms"
    end if
    if request.mask <> invalid and maskWorkerForStyle(styleName) = workerId
      fileTimer = CreateObject("roTimespan")
      fileTimer.Mark()
      drawShapeMask(request.mask)
      maskMs = fileTimer.TotalMilliseconds()
      maskTotalMs += maskMs
      maskCount++
      print "[ShapeLab:FILES:P5B] worker="; workerId; " mask  "; styleName; " = "; maskMs; "ms"
    end if
    requestIndex++
  end for

  totalMs = totalTimer.TotalMilliseconds()
  summary = {
    name: "summary",
    totalMs: totalMs,
    patchMs: patchTotalMs,
    maskMs: maskTotalMs,
    patchCount: patchCount,
    maskCount: maskCount
  }
  m.top.result = { workerId: workerId, results: [summary] }
end sub

function maskWorkerForStyle(styleName as string) as integer
  if styleName = "wowMaskedWorldsHeroMask" then return 0
  if styleName = "wowMotionHeroMask" or styleName = "maskRounded" or styleName = "maskCircle" then return 1
  if styleName = "wowCinematicMask" or styleName = "wowMotionFeatureMask" then return 2
  if styleName = "wowMaskedWorldsMask" or styleName = "wowMonumentMask" or styleName = "maskPill" then return 3
  return 4
end function

sub drawShapePatch(request as object)
  imageWidth = request.patchWidth + 2
  imageHeight = request.patchHeight + 2
  bitmap = CreateObject("roBitmap", { width: imageWidth, height: imageHeight, AlphaEnable: true })
  bitmap.SetAlphaEnable(true)
  bitmap.Clear(0)

  marker = 255
  bitmap.DrawRect(1 + request.stretchX[0], 0, max2(1, request.stretchX[1] - request.stretchX[0]), 1, marker)
  bitmap.DrawRect(0, 1 + request.stretchY[0], 1, max2(1, request.stretchY[1] - request.stretchY[0]), marker)
  bitmap.DrawRect(imageWidth - 1, 1 + request.contentY[0], 1, max2(1, request.contentY[1] - request.contentY[0]), marker)
  bitmap.DrawRect(1 + request.contentX[0], imageHeight - 1, max2(1, request.contentX[1] - request.contentX[0]), 1, marker)

  x = 1 + request.outsets.left
  y = 1 + request.outsets.top
  width = max2(1, request.patchWidth - request.outsets.left - request.outsets.right)
  height = max2(1, request.patchHeight - request.outsets.top - request.outsets.bottom)

  for each shadow in request.spec.shadows
    if shadow.inset = invalid or not shadow.inset
      spread = max2(0, valueOrZero(shadow.spread))
      drawRoundRect(bitmap, x + round2(shadow.x - spread), y + round2(shadow.y - spread), width + round2(spread * 2), height + round2(spread * 2), expandRadii(request.spec.cornerRadius, spread), colorStringToRgba(shadow.color), 0, 0)
    end if
  end for

  strokeColor = 0
  if request.spec.strokeColor <> invalid then strokeColor = colorStringToRgba(request.spec.strokeColor)
  drawRoundRect(bitmap, x, y, width, height, request.spec.cornerRadius, colorStringToRgba(request.spec.fillColor), request.spec.strokeWidth, strokeColor)

  png = bitmap.GetPng(0, 0, imageWidth, imageHeight)
  png.WriteFile(request.uri)
end sub

sub drawShapeMask(request as object)
  width = request.width
  height = request.height
  radii = request.geometry.radii
  bitmap = CreateObject("roBitmap", { width: width, height: height, AlphaEnable: true })
  bitmap.SetAlphaEnable(true)
  bitmap.Clear(0)

  middleStart = max2(0, min2(height, ceil2(max2(radii[0], radii[1]) - 0.5)))
  middleEnd = max2(middleStart, min2(height, Int(height - max2(radii[2], radii[3]) - 0.5) + 1))
  for y = 0 to middleStart - 1
    drawMaskCapRow(bitmap, width, height, radii, y)
  end for
  if middleEnd > middleStart
    bitmap.DrawRect(0, middleStart, width, middleEnd - middleStart, whiteWithCoverage(1))
  end if
  for y = middleEnd to height - 1
    drawMaskCapRow(bitmap, width, height, radii, y)
  end for

  png = bitmap.GetPng(0, 0, width, height)
  png.WriteFile(request.uri)
end sub

sub drawRoundRect(bitmap as object, originX as integer, originY as integer, width as integer, height as integer, radii as object, fillColor as dynamic, strokeWidth as dynamic, strokeColor as dynamic)
  roundedStroke = max2(0, round2(strokeWidth))
  hasStroke = roundedStroke > 0 and strokeColor <> 0
  innerWidth = width - roundedStroke * 2
  innerHeight = height - roundedStroke * 2
  innerRadii = [
    max2(0, radii[0] - roundedStroke),
    max2(0, radii[1] - roundedStroke),
    max2(0, radii[2] - roundedStroke),
    max2(0, radii[3] - roundedStroke)
  ]

  for y = 0 to height - 1
    outer = rowBounds(width, height, radii, y)
    if outer <> invalid
      if hasStroke
        bitmap.DrawRect(originX + outer[0], originY + y, outer[1] - outer[0], 1, strokeColor)
        innerY = y - roundedStroke
        if innerWidth > 0 and innerHeight > 0 and innerY >= 0 and innerY < innerHeight
          inner = rowBounds(innerWidth, innerHeight, innerRadii, innerY)
          if inner <> invalid
            bitmap.DrawRect(originX + roundedStroke + inner[0], originY + y, inner[1] - inner[0], 1, fillColor)
          end if
        end if
      else
        bitmap.DrawRect(originX + outer[0], originY + y, outer[1] - outer[0], 1, fillColor)
      end if
    end if
  end for
end sub

sub drawMaskCapRow(bitmap as object, width as integer, height as integer, radii as object, y as integer)
  py = y + 0.5
  left = roundedRowLeftEdge(py, height, radii)
  right = width - roundedRowRightEdge(py, height, radii)
  if right <= left then return
  solidStart = ceil2(left)
  solidEnd = Int(right)
  if solidEnd > solidStart
    bitmap.DrawRect(solidStart, y, solidEnd - solidStart, 1, whiteWithCoverage(1))
  end if
  if solidStart > left and solidStart >= 1
    bitmap.DrawRect(solidStart - 1, y, 1, 1, whiteWithCoverage(solidStart - left))
  end if
  if right > solidEnd and solidEnd < width
    bitmap.DrawRect(solidEnd, y, 1, 1, whiteWithCoverage(right - solidEnd))
  end if
end sub

function rowBounds(width as integer, height as integer, radii as object, y as integer) as dynamic
  py = y + 0.5
  leftEdge = roundedRowLeftEdge(py, height, radii)
  rightInset = roundedRowRightEdge(py, height, radii)
  first = max2(0, ceil2(leftEdge - 0.5))
  last = min2(width, Int(width - rightInset - 0.5) + 1)
  if last <= first then return invalid
  return [first, last]
end function

function roundedRowLeftEdge(py as float, height as integer, radii as object) as float
  if py < radii[0]
    return radii[0] - circleHalfChord(radii[0], radii[0] - py)
  else if py > height - radii[3]
    return radii[3] - circleHalfChord(radii[3], py - (height - radii[3]))
  end if
  return 0
end function

function roundedRowRightEdge(py as float, height as integer, radii as object) as float
  if py < radii[1]
    return radii[1] - circleHalfChord(radii[1], radii[1] - py)
  else if py > height - radii[2]
    return radii[2] - circleHalfChord(radii[2], py - (height - radii[2]))
  end if
  return 0
end function

function circleHalfChord(radius as float, distance as float) as float
  remainder = radius * radius - distance * distance
  if remainder > 0 then return Sqr(remainder)
  return 0
end function

function whiteWithCoverage(coverage as float) as dynamic
  alpha = max2(0, min2(255, round2(coverage * 255)))
  return 16777215 * 256 + alpha
end function

function colorStringToRgba(color as string) as dynamic
  value = color.Trim()
  if Left(value, 1) = "#" then value = Mid(value, 2)
  if Left(value, 2) = "0x" or Left(value, 2) = "0X" then value = Mid(value, 3)
  if Len(value) = 6 then value += "ff"
  if Len(value) <> 8 then return 0
  rr = hexByteValue(value, 0)
  gg = hexByteValue(value, 2)
  bb = hexByteValue(value, 4)
  aa = hexByteValue(value, 6)
  if rr < 0 or gg < 0 or bb < 0 or aa < 0 then return 0
  return rr * 16777216 + gg * 65536 + bb * 256 + aa
end function

function hexByteValue(value as string, offset as integer) as integer
  high = hexDigitValue(Mid(value, offset + 1, 1))
  low = hexDigitValue(Mid(value, offset + 2, 1))
  if high < 0 or low < 0 then return -1
  return high * 16 + low
end function

function hexDigitValue(char as string) as integer
  code = Asc(char)
  if code >= 48 and code <= 57 then return code - 48
  if code >= 65 and code <= 70 then return code - 55
  if code >= 97 and code <= 102 then return code - 87
  return -1
end function

function expandRadii(radii as object, spread as float) as object
  return [radii[0] + spread, radii[1] + spread, radii[2] + spread, radii[3] + spread]
end function

function valueOrZero(value as dynamic) as dynamic
  if value = invalid then return 0
  return value
end function

function round2(value as float) as integer
  if value >= 0 then return Int(value + 0.5)
  return -Int(-value + 0.5)
end function

function ceil2(value as float) as integer
  result = Int(value)
  if value > result then result++
  return result
end function

function max2(a as dynamic, b as dynamic) as dynamic
  if a > b then return a
  return b
end function

function min2(a as dynamic, b as dynamic) as dynamic
  if a < b then return a
  return b
end function
