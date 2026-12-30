import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Shared Ownership Admin | Orcabadger Developers',
    description: 'Protected admin panel to add, edit, publish, and manage Shared Ownership property listings.',
    robots: {
        index: false,
        follow: false
    }
};

export default function SharedOwnershipAdminLayout({
    children
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
