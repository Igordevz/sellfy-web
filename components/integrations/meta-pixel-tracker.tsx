"use client"

import Script from "next/script"
import { useEffect, useRef } from "react"

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    _fbq?: (...args: unknown[]) => void
  }
}

type MetaPixelTrackerProps = {
  pixelId: string
  onInitiateCheckout?: boolean
  onPurchase?: { value: number; productId: string } | null
}

export function MetaPixelTracker({
  pixelId,
  onInitiateCheckout,
  onPurchase,
}: MetaPixelTrackerProps) {
  const initialized = useRef(false)
  const purchaseFired = useRef(false)

  useEffect(() => {
    if (!initialized.current && window.fbq) {
      window.fbq("init", pixelId)
      window.fbq("track", "PageView")
      initialized.current = true
    }
  }, [pixelId])

  useEffect(() => {
    if (onInitiateCheckout && window.fbq) {
      window.fbq("track", "InitiateCheckout")
    }
  }, [onInitiateCheckout])

  useEffect(() => {
    if (onPurchase && window.fbq && !purchaseFired.current) {
      window.fbq("track", "Purchase", {
        value: onPurchase.value,
        currency: "BRL",
        content_ids: [onPurchase.productId],
        content_type: "product",
      })
      purchaseFired.current = true
    }
  }, [onPurchase])

  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
          `,
        }}
      />
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  )
}
