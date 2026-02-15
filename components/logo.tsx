import Link from "next/link"
import { Heart } from "lucide-react"

export function Logo({ textClassName = "text-foreground" }: { textClassName?: string }) {
  return (
    <Link href="/" className="flex items-center space-x-3 group">
      <Heart className="h-8 w-8 text-primary" />
      <span className={`text-2xl font-bold ${textClassName} group-hover:text-primary transition-colors duration-200 font-sans`}>
        ZuliSalud
      </span>
    </Link>
  )
}
