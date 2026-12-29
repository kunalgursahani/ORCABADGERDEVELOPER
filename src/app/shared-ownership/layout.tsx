import { Metadata } from 'next'

export const metadata: Metadata = {
    title: "Shared Ownership Program | Orcabadger Developers",
    description: "Learn about Orcabadger Developers' Shared Ownership Program - an innovative way to own premium property collaboratively with legal clarity.",
    keywords: ["Shared Ownership", "Property Investment", "Orcabadger Developers", "Collaborative Ownership", "Real Estate India"],
}

export default function SharedOwnershipLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return <>{children}</>
}
