const QRCode = require('qrcode');
const crypto = require('crypto');

// Generate unique QR code string
const generateUniqueQRString = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Generate QR code image as base64
const generateQRCodeImage = async (data) => {
  try {
    const qrCodeDataURL = await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 1
    });
    return qrCodeDataURL;
  } catch (error) {
    throw new Error('Error generating QR code image: ' + error.message);
  }
};

module.exports = {
  generateUniqueQRString,
  generateQRCodeImage
};
