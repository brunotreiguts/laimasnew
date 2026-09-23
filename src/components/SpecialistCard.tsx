import Image from 'next/image'

type Props = {
  imageUrl?: string
  imageAlt: string
  firstName: string
  lastName: string
  phone?: string
  email?: string
  description: string
}

export function SpecialistCard({ imageUrl, imageAlt, firstName, lastName, phone, email, description }: Props) {
  const descriptionLines = description.split('\n').map((line) => line.trim()).filter(Boolean)

  return (
    <article className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 p-6 rounded-2xl bg-linen-50 border border-linen-200">
      <div className="flex sm:flex-col items-center sm:items-start gap-4 sm:gap-3">
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-linen-200 border border-linen-200 shrink-0">
          {imageUrl ? (
            <Image src={imageUrl} alt={imageAlt} fill sizes="(min-width: 640px) 128px, 96px" className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-pine-800/40 text-2xl font-sans">
              {firstName[0]}
              {lastName[0]}
            </div>
          )}
        </div>
        <h2 className="sm:hidden text-lg font-serif font-bold text-pine-900">
          {firstName} {lastName}
        </h2>
      </div>
      <div>
        <h2 className="hidden sm:block text-lg font-serif font-bold text-pine-900">
          {firstName} {lastName}
        </h2>
        {(phone || email) && (
          <div className="mt-1 space-y-1 text-sm">
            {phone && (
              <a href={`tel:${phone.replace(/\s+/g, '')}`} className="block py-0.5 text-charcoal/70 hover:text-pine-800">
                {phone}
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className="block py-0.5 text-charcoal/70 hover:text-pine-800">
                {email}
              </a>
            )}
          </div>
        )}
        {descriptionLines.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-sm text-charcoal/80 leading-relaxed">
            {descriptionLines.map((line, index) => (
              <li key={index} className="flex gap-2">
                <span className="text-terracotta-600">•</span>
                <span>{line.replace(/^[•-]\s*/, '')}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
