'use client';

import { Clock3 } from 'lucide-react';
import Link from 'next/link';

import { AppMenu } from '@/components/AppMenu';

export default function PageHeader() {
  return (
    <div className="flex items-center justify-between mb-8 pb-8 border-b border-border">
      <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        <Clock3 className="w-6 h-6 text-primary" />
        <h1 className="font-sans text-lg font-semibold tracking-tight text-foreground">
          Trackydoro
        </h1>
      </Link>
      <AppMenu />
    </div>
  );
}
