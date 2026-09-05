type PricingItem = {
  id: string
  label: string
  price: number
  unitLabel?: string
}

type Props = {
  items: PricingItem[]
  startingAtLabel: string
}

export function PricingTable({ items, startingAtLabel }: Props) {
  return (
    <ul className="divide-y divide-linen-200">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between py-3">
          <span className="text-sm text-charcoal/80">{item.label}</span>
          <span className="text-sm text-charcoal/80">
            {startingAtLabel}{' '}
            <span className="font-semibold text-pine-800">
              {item.price} €{item.unitLabel ? ` ${item.unitLabel}` : ''}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
