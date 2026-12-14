import React from 'react'
import Link from 'next/link'

export default function RootNotFound() {
  return (
    <html lang="en">
      <body className="bg-[#F6F7F5] text-[#1E2A32] font-sans antialiased">
        <main className="max-w-[680px] mx-auto px-6 py-24 text-center space-y-6">
          <h1 className="text-3xl font-bold text-[#0F3B4C]">Page not found</h1>
          <p className="text-[#5F6B73]">
            The page you requested could not be found. Search our properties or return home.
          </p>
          <form action="/properties" method="GET" className="flex gap-2 max-w-md mx-auto">
            <input
              type="text"
              name="district"
              placeholder="Search by district (e.g. gasabo)"
              className="flex-1 min-h-[44px] px-3.5 rounded-[10px] border border-[#E3E7E4] bg-white"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-[10px] bg-[#0F3B4C] text-white font-medium"
            >
              Search
            </button>
          </form>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/properties"
              className="min-h-[44px] inline-flex items-center px-5 rounded-[10px] bg-[#0F3B4C] text-white text-sm font-medium"
            >
              Properties
            </Link>
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center px-5 rounded-[10px] border border-[#0F3B4C] text-[#0F3B4C] text-sm font-medium"
            >
              Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
