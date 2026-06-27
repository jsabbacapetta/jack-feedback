import QRCode from 'qrcode'

export async function generateQRPng(url: string, width = 1024): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: 'png',
    width,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  })
}
