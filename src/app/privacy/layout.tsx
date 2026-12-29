import { Metadata } from 'next'

export const metadata: Metadata = {
    title: "Privacy Policy | Orcabadger Developers",
    description: "Privacy Policy for Orcabadger Developers LLP. We are committed to protecting your privacy in compliance with Indian laws.",
}

export default function PrivacyLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return <>{children}</>
}
