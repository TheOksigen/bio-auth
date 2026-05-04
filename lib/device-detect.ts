import { UAParser } from "ua-parser-js"

export type DetectedDevice = {
  deviceName: string
  browser: string
  os: string
  deviceType: "mobile" | "desktop"
}

function normalizeValue(value: string | undefined, fallback: string) {
  return value?.trim() || fallback
}

export function detectDevice(userAgent: string | null | undefined): DetectedDevice {
  const parser = new UAParser(userAgent ?? "")
  const browser = normalizeValue(parser.getBrowser().name, "Naməlum brauzer")
  const os = normalizeValue(parser.getOS().name, "Naməlum ƏS")
  const device = parser.getDevice()
  const deviceType =
    device.type === "mobile" || device.type === "tablet" ? "mobile" : "desktop"
  const hardwareName = [device.vendor, device.model].filter(Boolean).join(" ").trim()
  const deviceName =
    hardwareName ||
    (deviceType === "mobile" ? `${os} mobil cihaz` : `${os} masaüstü cihaz`)

  return {
    deviceName,
    browser,
    os,
    deviceType,
  }
}

export function sameDevice(
  device: {
    browser: string
    os: string
    deviceType: string
  },
  current: Pick<DetectedDevice, "browser" | "os" | "deviceType">
) {
  return (
    device.browser === current.browser &&
    device.os === current.os &&
    device.deviceType === current.deviceType
  )
}
