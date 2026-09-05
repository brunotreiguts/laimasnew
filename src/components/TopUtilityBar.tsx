type Props = {
  phone: string
  email: string
  hoursLabel: string
  locationLabel: string
}

export function TopUtilityBar({ phone, email, hoursLabel, locationLabel }: Props) {
  return (
    <header className="border-b border-linen-200 bg-linen-100/80 backdrop-blur-md text-xs font-medium text-pine-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <a className="hover:text-pine-900 transition-colors" href={`tel:${phone.replace(/\s+/g, '')}`}>
            {phone}
          </a>
          <a className="hidden sm:inline hover:text-pine-900 transition-colors" href={`mailto:${email}`}>
            {email}
          </a>
          <span className="hidden md:inline text-charcoal/60">{hoursLabel}</span>
        </div>
        <span className="text-charcoal/60 hidden sm:inline">{locationLabel}</span>
      </div>
    </header>
  )
}
