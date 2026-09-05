type PricingItem = {
  id: string
  label: string
  price: number
  unitLabel?: string
}

type Props = {
  items: PricingItem[]
}

export function PricingTable({ items }: Props) {
  return (
    <ul className="divide-y divide-linen-200">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between py-3">
          <span className="text-sm text-charcoal/80">{item.label}</span>
          <span className="text-sm font-semibold text-pine-800">
            {item.price} €{item.unitLabel ? ` ${item.unitLabel}` : ''}
          </span>
        </li>
      ))}
    </ul>
  )
}
