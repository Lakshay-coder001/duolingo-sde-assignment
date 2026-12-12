import {
  BookOpen,
  Coffee,
  Hand,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Plane,
  ShoppingBag,
  Star,
} from "lucide-react";

type SkillIconProps = {
  iconKey: string;
  locked?: boolean;
  className?: string;
};

/**
 * Map seeded `icon_key` values to Lucide icons, with a padlock for locked nodes.
 */
export function SkillIcon({ iconKey, locked = false, className = "h-8 w-8" }: SkillIconProps) {
  if (locked) {
    return <Lock className={className} aria-hidden="true" />;
  }

  switch (iconKey) {
    case "hand-wave":
      return <Hand className={className} aria-hidden="true" />;
    case "coffee":
      return <Coffee className={className} aria-hidden="true" />;
    case "heart":
      return <Heart className={className} aria-hidden="true" />;
    case "plane":
      return <Plane className={className} aria-hidden="true" />;
    case "shopping-bag":
      return <ShoppingBag className={className} aria-hidden="true" />;
    case "map-pin":
      return <MapPin className={className} aria-hidden="true" />;
    case "message-circle":
      return <MessageCircle className={className} aria-hidden="true" />;
    case "book":
      return <BookOpen className={className} aria-hidden="true" />;
    default:
      return <Star className={className} aria-hidden="true" />;
  }
}
