import { ThemeProvider } from 'next-themes'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Design Team Documentation',
  description:
    'Internal documentation for product teams — design reviews, meeting notes, revisions, and feedback.',
}

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="docs-app min-h-screen bg-background text-foreground">
        {children}
      </div>
    </ThemeProvider>
  )
}
