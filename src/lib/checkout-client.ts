type RazorpayOptions = {
  key: string; order_id: string; amount: number; currency: string; name: string;
  prefill: { name: string; email: string; contact: string };
  handler: () => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
}
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => { open(): void } } }

let loadingCheckout: Promise<void> | undefined
export function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  if (!loadingCheckout) loadingCheckout = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    const fail = () => { window.clearTimeout(timer); loadingCheckout = undefined; script.remove(); reject(new Error('Unable to load Razorpay checkout. Please retry.')) }
    const timer = window.setTimeout(fail, 12000)
    script.onload = () => { window.clearTimeout(timer); resolve() }
    script.onerror = fail
    document.head.append(script)
  })
  return loadingCheckout
}

