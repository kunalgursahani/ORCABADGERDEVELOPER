import { Metadata } from 'next';
import TestimonialsClient from './TestimonialsClient';

export const metadata: Metadata = {
  title: 'Client Testimonials | Orcabadger Developers LLP',
  description: 'Read what our clients have to say about their experience with Orcabadger Developers LLP.',
};

export default function TestimonialsPage() {
  return <TestimonialsClient />;
}
