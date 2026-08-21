import fs from 'fs';
let code = fs.readFileSync('src/pages/CheckoutPage.tsx', 'utf8');

// Remove the incorrect injection
code = code.replace(
  /                \{\(\!settings \|\| settings\.paymentBanglaQr === 'true'\) && \([\s\S]*?\}\)            \}\)            <\/div>/m,
  '            </div>'
);

// Inject into the correct spot (Payment Methods)
const correctSpot = '{(!settings || settings.paymentCod !== \'false\') && (\n                  <label className={`relative flex items-center justify-between p-5 border-2 rounded-xl cursor-pointer transition-all ${selectedPayment === \'cod\' ? \'border-green-500 bg-green-50/30\' : \'border-slate-200 hover:border-slate-300\'}`}>\n                    <div className="flex items-center">\n                      <input type="radio" value="cod" {...register(\'paymentMethod\')} className="h-5 w-5 text-green-600 focus:ring-green-500" />\n                      <span className="ml-3 font-semibold text-slate-900 flex flex-col">\n                        Cash on Delivery (COD)\n                        <span className="text-xs text-slate-500 font-normal">Pay with cash upon delivery</span>\n                      </span>\n                    </div>\n                    <Wallet className="text-green-500 w-6 h-6" />\n                  </label>\n                )}';

const replacement = correctSpot + `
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
              </div>
              
              {selectedPayment === 'bangla_qr' && settings?.paymentBanglaQrImage && (
                <div className="mt-6 p-6 border border-purple-200 bg-purple-50 rounded-xl text-center">
                  <p className="text-sm text-slate-700 mb-4">{settings.paymentBanglaQrInstructions || 'Please scan the QR code to make your payment.'}</p>
                  <img src={settings.paymentBanglaQrImage} alt="Bangla QR Code" className="mx-auto max-w-[200px] rounded-lg shadow-sm mb-6" />
                  <div className="text-left max-w-md mx-auto">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Transaction ID *</label>
                    <input type="text" {...register('transactionId', { required: selectedPayment === 'bangla_qr' })} placeholder="Enter Transaction ID from your Mobile Banking App" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                  </div>
                </div>
              )}`;

code = code.replace(correctSpot + '\n              </div>', replacement);
fs.writeFileSync('src/pages/CheckoutPage.tsx', code);
