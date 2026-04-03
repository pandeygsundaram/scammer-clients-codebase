// lib/loadRazorpay.ts

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const loadRazorpay = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // If already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script: HTMLScriptElement = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};
