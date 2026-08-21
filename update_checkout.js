import fs from 'fs';
let code = fs.readFileSync('src/pages/CheckoutPage.tsx', 'utf8');

// Update orderData
code = code.replace(
  'paymentMethod: data.paymentMethod,',
  'paymentMethod: data.paymentMethod,\n        transactionId: data.transactionId,'
);

// Update payment method fallbacks
code = code.replace(
  'else if (data.paymentCod === \'true\') setValue(\'paymentMethod\', \'cod\');',
  'else if (data.paymentCod === \'true\') setValue(\'paymentMethod\', \'cod\');\n          else if (data.paymentBanglaQr === \'true\') setValue(\'paymentMethod\', \'bangla_qr\');'
);

// Update UI options
const qrOption = `
                {(!settings || settings.paymentBanglaQr === 'true') && (
                  <label className={\`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all \${selectedPayment === 'bangla_qr' ? 'border-purple-500 bg-purple-50/30' : 'border-slate-200 hover:border-slate-300'}\`}>
                    <div className="flex items-center">
                      <input type="radio" value="bangla_qr" {...register('paymentMethod')} className="h-5 w-5 text-purple-600 focus:ring-purple-500" />
                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">
                        Bangla QR
                        <span className="text-xs text-slate-500 font-normal">Scan and Pay</span>
                      </span>
                    </div>
                    <Wallet className="text-purple-500 w-6 h-6" />
                  </label>
                )}
`;

code = code.replace(
  '</div>\n            </div>',
  '</div>\n' + qrOption + '\n            {selectedPayment === \'bangla_qr\' && settings?.paymentBanglaQrImage && (\n              <div className="mt-4 p-4 border border-purple-200 bg-purple-50 rounded-lg text-center">\n                <p className="text-sm text-slate-700 mb-4">{settings.paymentBanglaQrInstructions || \'Please scan the QR code to make your payment.\'}</p>\n                <img src={settings.paymentBanglaQrImage} alt="Bangla QR Code" className="mx-auto max-w-[200px] rounded-lg shadow-sm mb-4" />\n                <div className="text-left">\n                  <label className="block text-sm font-medium text-slate-700 mb-1">Transaction ID *</label>\n                  <input type="text" {...register(\'transactionId\', { required: selectedPayment === \'bangla_qr\' })} placeholder="Enter Transaction ID" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />\n                </div>\n              </div>\n            )}\n            </div>'
);

fs.writeFileSync('src/pages/CheckoutPage.tsx', code);
