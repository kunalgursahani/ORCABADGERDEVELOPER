import { Metadata } from 'next'

export const metadata: Metadata = {
    title: "Terms of Service | Orcabadger Developers",
    description: "Terms of Service for Orcabadger Developers LLP. Please read these terms carefully before using our services.",
}

export default function TermsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return <>{children}</>
}
