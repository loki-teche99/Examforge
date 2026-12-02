import * as React from "react"
import { StructuredData } from "./structured-data"

export interface BreadcrumbSchemaProps {
  items: {
    label: string
    href?: string
  }[]
  baseUrl?: string
}

export function BreadcrumbSchema({ items, baseUrl = "https://examforge.example.com" }: BreadcrumbSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.label,
      "item": item.href ? `${baseUrl}${item.href}` : undefined
    }))
  }

  return <StructuredData data={schema} />
}
