import { Metadata } from 'next'

export const metadata: Metadata = {
    title: "Shared Ownership Program | Orcabadger Developers",
    description: "Explore Orcabadger Developers' Shared Ownership Program for plots, residential flats, villas, and commercial properties — with member access, FAQs, and enquiries.",
    keywords: ["Shared Ownership", "Co-ownership Plots", "Shared Flat Ownership", "Shared Villa Ownership", "Commercial Co-ownership", "Orcabadger Developers", "Real Estate India"],
}

export default function SharedOwnershipLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return <>{children}</>
}
