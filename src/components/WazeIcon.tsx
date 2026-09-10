import Image from 'next/image'

type Props = {
  className?: string
}

export function WazeIcon({ className }: Props) {
  return <Image src="/waze-icon.png" alt="Waze" width={32} height={32} className={className} />
}
